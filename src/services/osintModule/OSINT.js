import axios from "axios";
import { getChatSessionData } from "../../db/services/exploitationStore/getChatSessionData.js";
import envVariables from "../../envConfig.js";
import { appendToOSINTDump } from "../../db/services/osint/appendToOSINTDump.js";
import { addDocuments } from "../pineconeStore.js";
import { OpenAIEmbeddings } from "@langchain/openai";
import { embeddingAda2 } from "../lang/llmModels.js";
import { AddOsintNameSpaceToSession } from "../../db/services/osint/AddOsintNameSpaceToSession.js";
import { flattenObjectToText, sanitizeMetadata } from "../../libs/utils.js";
import { createNewSnovDynamicWorkflow } from "../../db/services/osint/createNewSnovDynamicWorkflow.js";
import { osintSnovDynamicWorkflow } from "../../db/services/osint/osintSnovDynamicWorkflow.js";
import { osintSnovDynamicWorkflowTable } from "../../db/tables.js";
import { getSupabaseClient } from "../../db/connectdb.db.js";
import { getOsintSnovWorkflow } from "../../db/services/osint/getOsintSnoveWorkflow.js";
function extractTaskHash(resp) {
    return resp?.data?.task_hash        // enrichment / finder endpoints
        ?? resp?.meta?.task_hash        // domain-search family
        ?? resp?.task_hash;             // fallback
}
const FIELD_MAP = {
    name: "full_name",
    phone: "phone_numbers",
    email: "emails.address",
    company: "experience.company.name",
    location_state: "location_state",
};
export class OSINT {
    constructor({
        sessionId,
        prompt,
        socket,
        toolCallData = {
            name: "john doe",
            phone: "",
            email: "",
            company: "",
            location_state: "",
        }
    }) {
        this.sessionId = sessionId;
        this.prompt = prompt;
        this.sessionData;
        this.osintNamespaces = "";
        this.socket = socket;
        this.toolCallData = toolCallData;
        // Snov.io token management
        this.snovAccessToken = null;
        this.snovTokenExpiry = null;
        console.log("[OSINT] Constructor called with:", { sessionId, prompt });
    }

    // ========== WORKFLOW BLUEPRINT TEMPLATES ==========

    getWorkflowBlueprint(inputType, value) {
        const blueprints = {
            domain: (domain) => [
                { "apiIntent": "snov:domain-search", "value": domain, "isLoading": true, "result": {} },
                { "apiIntent": "snov:domain-prospects", "value": domain, "isLoading": true, "result": {}, "paged": true },
                { "apiIntent": "snov:domain-emails", "value": domain, "isLoading": true, "result": {}, "paged": true },
                { "apiIntent": "snov:generic-contacts", "value": domain, "isLoading": true, "result": {} },
                { "apiIntent": "dehashed:domain", "value": domain, "isLoading": true, "result": {} },
                { "apiIntent": "tavily:web-search", "value": domain, "isLoading": true, "result": {} },
                { "apiIntent": "firecrawl:scrape", "value": domain, "isLoading": true, "result": {} }
            ],

            company: (companyName) => [
                { "apiIntent": "snov:company-domain-by-name", "value": companyName, "isLoading": true, "result": {}, "spawn": "domain" }
            ],

            email: (email) => [
                { "apiIntent": "snov:get-profile-by-email", "value": email, "isLoading": true, "result": {}, "spawn": "domain" },
                { "apiIntent": "pdl:person-search-by-email", "value": email, "isLoading": true, "result": {}, "spawn": "person" },
                { "apiIntent": "dehashed:email", "value": email, "isLoading": true, "result": {} }
            ],

            person: (person) => [
                { "apiIntent": "pdl:person-search", "value": person, "isLoading": true, "result": {}, "spawn": "emailsByName" }
            ],

            linkedin: (linkedinUrl) => [
                { "apiIntent": "snov:li-profiles-by-urls", "value": linkedinUrl, "isLoading": true, "result": {}, "spawn": "person,company" },
                { "apiIntent": "snov:add-url-for-search", "value": linkedinUrl, "isLoading": true, "result": {} },
                { "apiIntent": "snov:get-emails-from-url", "value": linkedinUrl, "isLoading": true, "result": {}, "spawn": "email" }
            ],

            phone: (phoneNumber) => [
                { "apiIntent": "pdl:person-search-by-phone", "value": phoneNumber, "isLoading": true, "result": {}, "spawn": "email" },
                { "apiIntent": "dehashed:phone", "value": phoneNumber, "isLoading": true, "result": {}, "spawn": "email" }
            ],

            username: (username) => [
                { "apiIntent": "tavily:web-search", "value": `${username} email`, "isLoading": true, "result": {}, "spawn": "email,domain" },
                { "apiIntent": "firecrawl:scrape", "value": `https://github.com/${username}`, "isLoading": true, "result": {}, "spawn": "email,domain" }
            ]
        };

        return blueprints[inputType] ? blueprints[inputType](value) : [];
    }

    // ========== WORKFLOW MANAGEMENT METHODS ==========

    async createWorkflow(inputType, value, sessionId = null) {
        try {
            console.log(`[OSINT] Creating workflow for ${inputType}:`, value);

            const workflowTasks = this.getWorkflowBlueprint(inputType, value);

            if (workflowTasks.length === 0) {
                throw new Error(`No workflow blueprint found for input type: ${inputType}`);
            }

            const workflowData = {
                sessionId: sessionId || this.sessionId,
                inputType,
                inputValue: value,
                workflow: workflowTasks,
                status: 'pending',
                createdAt: new Date().toISOString(),
                isError: false,
                errorReason: null
            };

            const workflowId = await createNewSnovDynamicWorkflow(workflowData);
            console.log(`[OSINT] Workflow created with ID: ${workflowId}`);

            return workflowId;
        } catch (error) {
            console.error("[OSINT] Error creating workflow:", error.message);
            throw error;
        }
    }

    /* ---------------------------------------------------------
 *  Execute an entire dynamic-workflow row (sequential runner)
 *  ---------------------------------------------------------
 *  • fetches the JSONB `workflow` array from DB
 *  • runs each task with this.executeTask(...)
 *  • persists the row after **every** mutation so the
 *    front-end poller always sees real-time state
 *  • handles pagination (`paged`) and “spawn” rules
 *  • sets global error flags on any un-handled exception
 * ---------------------------------------------------------*/
    /* ---------------------------------------------------------
   *  Execute an entire dynamic-workflow row (sequential runner)
   * ---------------------------------------------------------*/
    async executeWorkflow(workflowId) {

        /* --- tiny helper that persists the row --- */
        const writeRow = async (workflow, isError = false, reason = null) =>
            osintSnovDynamicWorkflow(
                workflowId,
                { workflow, status: isError ? "failed" : "running" },
                isError,
                reason
            );

        /* --- bootstrap ------------------------------------------------*/
        let { workflow } = await getOsintSnovWorkflow(workflowId);
        console.log(`[OSINT] Executing workflow ${workflowId} with tasks:`, workflow);
        await writeRow(workflow);                     // mark "running"

        /* --- sequential runner ---------------------------------------*/
        for (let idx = 0; idx < workflow.length; idx++) {
            const t = workflow[idx];
            if (!t.isLoading) continue;               // already processed

            try {
                /* 1️⃣ run the task (includes polling for Snov tasks) */
                let done = await this.executeTask(t);

                workflow[idx] = done;                 // save finished task

                /* ---- pagination support ---- */
                if (t.paged && done.result?.links?.next) {
                    workflow.push({
                        apiIntent: t.apiIntent,
                        value: done.result.links.next,
                        isLoading: true,
                        result: {},
                        paged: true
                    });
                }

                /* ---- spawn-rule support ---- */
                if (t.spawn && typeof done.result === "object") {
                    const spawnArr = t.spawn.split(",").map(s => s.trim());
                    for (const s of spawnArr) {
                        if (s === "domain" && done.result?.meta?.domain) {
                            workflow.push(
                                ...this.getWorkflowBlueprint("domain",
                                    done.result.meta.domain)
                            );
                        }
                        if (s === "person" && done.result?.data?.name) {
                            workflow.push(
                                ...this.getWorkflowBlueprint("person",
                                    done.result.data.name)
                            );
                        }
                        // add more spawn handlers as needed
                    }
                }

                await writeRow(workflow);             // persist progress
            } catch (err) {
                /* -------- error branch -------- */
                workflow[idx] = {
                    ...t,
                    isLoading: false,
                    result: { error: err.message }
                };
                await writeRow(workflow, true, err.message);
                console.error(`[OSINT] Workflow ${workflowId} halted →`, err.message);
                throw err;                            // bubble up
            }
        }

        /* --- success -------------------------------------------------*/
        await osintSnovDynamicWorkflow(
            workflowId,
            { workflow, status: "completed" },
            false,
            null
        );
        console.log(`[OSINT] Workflow ${workflowId} completed ✔`);
        return workflow;                              // final state
    }


    async executeTask(task) {
        try {
            console.log(`[OSINT] Executing task: ${task.apiIntent}`);

            const [service, method] = task.apiIntent.split(':');
            let result = null;

            switch (service) {
                case 'snov':
                    result = await this.executeSnovTask(method, task.value);
                    break;
                case 'pdl':
                    result = await this.executePDLTask(method, task.value);
                    break;
                case 'dehashed':
                    result = await this.executeDehashedTask(method, task.value);
                    break;
                case 'tavily':
                    result = await this.executeTavilyTask(method, task.value);
                    break;
                case 'firecrawl':
                    result = await this.executeFirecrawlTask(method, task.value);
                    break;
                default:
                    throw new Error(`Unknown service: ${service}`);
            }

            return {
                ...task,
                isLoading: false,
                result: result || {}
            };
        } catch (error) {
            console.error(`[OSINT] Error executing task ${task.apiIntent}:`, error.message);
            return {
                ...task,
                isLoading: false,
                result: { error: error.message }
            };
        }
    }    // ========== INDIVIDUAL API TASK EXECUTORS ==========

    async executeSnovTask(method, value) {
        try {
            let result;
            switch (method) {
                case 'domain-search':
                    result = await this.runSnovTaskWithPolling(this.startDomainSearch, value);
                    break;
                case 'domain-prospects':
                    result = await this.runSnovTaskWithPolling(this.startDomainProspectsSearch, value);
                    break;
                case 'domain-emails':
                    result = await this.runSnovTaskWithPolling(this.startDomainEmailsSearch, value);
                    break;
                case 'generic-contacts':
                    result = await this.runSnovTaskWithPolling(this.startGenericContactsSearch, value);
                    break;
                case 'company-domain-by-name':
                    result = await this.runSnovTaskWithPolling(this.startCompanyDomainByName, Array.isArray(value) ? value : [value]);
                    break;
                case 'li-profiles-by-urls':
                    result = await this.runSnovTaskWithPolling(this.startLinkedInProfilesByUrls, Array.isArray(value) ? value : [value]);
                    break;
                case 'get-profile-by-email':
                    result = await this.getProfileByEmail(value);
                    break;
                case 'add-url-for-search':
                    result = await this.addUrlForSearch(value);
                    break;
                case 'get-emails-from-url':
                    result = await this.getEmailsFromUrl(value);
                    break;
                case 'emails-by-domain-by-name':
                    result = await this.runSnovTaskWithPolling(this.startEmailsByDomainByName, Array.isArray(value) ? value : [value]);
                    break;
                case 'get-domain-emails-count':
                    result = await this.getDomainEmailsCount(value);
                    break;
                default:
                    throw new Error(`Unknown Snov method: ${method}`);
            }

            return this.formatApiResult(`snov:${method}`, value, result);
        } catch (error) {
            console.error(`[OSINT] Snov task ${method} failed:`, error.message);
            throw error;
        }
    }

    async executePDLTask(method, value) {
        try {
            let result;
            switch (method) {
                case 'person-search':
                    result = await this.searchPerson();
                    break;
                case 'person-search-by-email':
                    result = await this.searchPersonByEmail(value);
                    break;
                case 'person-search-by-phone':
                    result = await this.searchPersonByPhone(value);
                    break;
                default:
                    throw new Error(`Unknown PDL method: ${method}`);
            }

            return this.formatApiResult(`pdl:${method}`, value, result);
        } catch (error) {
            console.error(`[OSINT] PDL task ${method} failed:`, error.message);
            throw error;
        }
    }

    async executeDehashedTask(method, value) {
        try {
            let result;
            switch (method) {
                case 'domain':
                    result = await this.dehashedAndStore(`domain:${value}`);
                    break;
                case 'email':
                    result = await this.dehashedAndStore(`email:${value}`);
                    break;
                case 'phone':
                    result = await this.dehashedAndStore(`phone:${value}`);
                    break;
                default:
                    throw new Error(`Unknown Dehashed method: ${method}`);
            }

            return this.formatApiResult(`dehashed:${method}`, value, result);
        } catch (error) {
            console.error(`[OSINT] Dehashed task ${method} failed:`, error.message);
            throw error;
        }
    }

    async executeTavilyTask(method, value) {
        try {
            let result;
            switch (method) {
                case 'web-search':
                    result = await this.tavilyWebSearch(value);
                    break;
                default:
                    throw new Error(`Unknown Tavily method: ${method}`);
            }

            return this.formatApiResult(`tavily:${method}`, value, result);
        } catch (error) {
            console.error(`[OSINT] Tavily task ${method} failed:`, error.message);
            throw error;
        }
    }

    async executeFirecrawlTask(method, value) {
        try {
            let result;
            switch (method) {
                case 'scrape':
                    result = await this.firecrawlScrape(value);
                    break;
                default:
                    throw new Error(`Unknown Firecrawl method: ${method}`);
            }

            return this.formatApiResult(`firecrawl:${method}`, value, result);
        } catch (error) {
            console.error(`[OSINT] Firecrawl task ${method} failed:`, error.message);
            throw error;
        }
    }

    // ========== RESULT FORMATTING AND STORAGE ==========

    formatApiResult(apiIntent, inputValue, rawResult) {
        try {
            if (!rawResult) {
                return {
                    apiIntent,
                    resultFoundStr: `No results found for ${inputValue}`,
                    result: {}
                };
            }

            let resultData = rawResult;
            let count = 0;

            // Extract core data and count based on API response structure
            if (rawResult.data && Array.isArray(rawResult.data)) {
                count = rawResult.data.length;
                resultData = rawResult.data.slice(0, 20); // Limit to top 20
            } else if (rawResult.emails && Array.isArray(rawResult.emails)) {
                count = rawResult.emails.length;
                resultData = rawResult.emails.slice(0, 20);
            } else if (rawResult.prospects && Array.isArray(rawResult.prospects)) {
                count = rawResult.prospects.length;
                resultData = rawResult.prospects.slice(0, 20);
            } else if (rawResult.entries && Array.isArray(rawResult.entries)) {
                count = rawResult.entries.length;
                resultData = rawResult.entries.slice(0, 20);
            } else if (rawResult.results && Array.isArray(rawResult.results)) {
                count = rawResult.results.length;
                resultData = rawResult.results.slice(0, 20);
            } else if (Array.isArray(rawResult)) {
                count = rawResult.length;
                resultData = rawResult.slice(0, 20);
            } else {
                // Keep object as is for non-array results
                count = 1;
                resultData = rawResult;
            }

            const resultFoundStr = count > 0
                ? `Found ${count} results for ${inputValue}`
                : `No results found for ${inputValue}`;

            return {
                apiIntent,
                resultFoundStr,
                result: resultData
            };
        } catch (error) {
            console.error("[OSINT] Error formatting API result:", error.message);
            return {
                apiIntent,
                resultFoundStr: `Error processing results for ${inputValue}`,
                result: { error: error.message }
            };
        }
    }

    // ========== VECTORIZATION HELPER ==========

    async vectorizeAndStore(data, source, metadata = {}) {
        try {
            if (!data || !this.osintNamespaces) {
                console.log("[OSINT] No data or namespace to vectorize");
                return;
            }
            const newData = data?.data ?? data;
            let documents = [];
            console.log(newData, source, metadata, "is Being vectorized", "==".repeat(20));
            if (Array.isArray(newData)) {
                documents = newData.map(item => ({
                    value: flattenObjectToText(item),
                    metadata: {
                        ...sanitizeMetadata(item),
                        source,
                        ...sanitizeMetadata(metadata)
                    }
                }));
            } else {
                documents = [{
                    value: flattenObjectToText(newData),
                    metadata: {
                        ...sanitizeMetadata(newData),
                        source,
                        ...sanitizeMetadata(metadata)
                    }
                }];
            }

            if (documents.length > 0) {
                await addDocuments({
                    documents,
                    embedder: new OpenAIEmbeddings({
                        openAIApiKey: envVariables.OPENAI_API_KEY,
                        model: embeddingAda2,
                    }),
                    indexName: "ai-formula-session-001",
                    namespace: `osint-${this.osintNamespaces}`,
                });

                console.log(`[OSINT] Vectorized ${documents.length} documents from ${source}`);
            }
        } catch (error) {
            console.error("[OSINT] Vectorization failed:", error.message);
        }
    }

    // ========== PLACEHOLDER METHODS FOR NON-SNOV APIs ==========

    async searchPersonByEmail(email) {
        try {
            console.log(`[OSINT] PDL person search by email: ${email}`);

            const body = {
                query: {
                    bool: {
                        must: [
                            { term: { "emails.address": email } }
                        ]
                    }
                },
                size: 10,
                dataset: "all"
            };

            const response = await axios.post(
                "https://api.peopledatalabs.com/v5/person/search",
                body,
                {
                    headers: {
                        "X-Api-Key": envVariables.PEOPLES_DATA_LAB_API_KEY,
                        "Content-Type": "application/json",
                    },
                }
            );

            const entries = response?.data?.data || [];
            if (entries.length > 0) {
                // Vectorize and store
                await this.vectorizeAndStore(entries, "pdl_email", { email });

                // Store in database
                await appendToOSINTDump("pdl_email", entries);
            }

            return { data: entries, count: entries.length };
        } catch (error) {
            console.error(`[OSINT] PDL person search by email failed:`, error.message);
            throw error;
        }
    }

    async searchPersonByPhone(phone) {
        try {
            console.log(`[OSINT] PDL person search by phone: ${phone}`);

            const body = {
                query: {
                    bool: {
                        must: [
                            { term: { "phone_numbers": phone } }
                        ]
                    }
                },
                size: 10,
                dataset: "all"
            };

            const response = await axios.post(
                "https://api.peopledatalabs.com/v5/person/search",
                body,
                {
                    headers: {
                        "X-Api-Key": envVariables.PEOPLES_DATA_LAB_API_KEY,
                        "Content-Type": "application/json",
                    },
                }
            );

            const entries = response?.data?.data || [];
            if (entries.length > 0) {
                // Vectorize and store
                await this.vectorizeAndStore(entries, "pdl_phone", { phone });

                // Store in database
                await appendToOSINTDump("pdl_phone", entries);
            }

            return { data: entries, count: entries.length };
        } catch (error) {
            console.error(`[OSINT] PDL person search by phone failed:`, error.message);
            throw error;
        }
    }

    async tavilyWebSearch(query) {
        try {
            console.log(`[OSINT] Tavily web search: ${query}`);

            const response = await axios.post(
                "https://api.tavily.com/search",
                {
                    api_key: envVariables.TAVILY_API_KEY,
                    query: query,
                    search_depth: "advanced",
                    include_answer: true,
                    include_raw_content: true,
                    max_results: 10,
                    include_images: false,
                    include_image_descriptions: false,
                    format: "json"
                },
                {
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );

            const results = response?.data?.results || [];
            if (results.length > 0) {
                // Vectorize and store
                await this.vectorizeAndStore(results, "tavily_search", { query });

                // Store in database
                await appendToOSINTDump("tavily_search", response.data);
            }

            return {
                data: results,
                results: results,
                answer: response?.data?.answer || null,
                count: results.length
            };
        } catch (error) {
            console.error(`[OSINT] Tavily web search failed:`, error.message);
            throw error;
        }
    }

    async firecrawlScrape(url) {
        try {
            console.log(`[OSINT] Firecrawl scrape: ${url}`);

            const response = await axios.post(
                "https://api.firecrawl.dev/v0/scrape",
                {
                    url: url,
                    pageOptions: {
                        onlyMainContent: true,
                        includeHtml: false,
                        screenshot: false,
                        waitFor: 0
                    },
                    extractorOptions: {
                        mode: "llm-extraction",
                        extractionPrompt: "Extract all contact information, email addresses, phone numbers, and company details from this page."
                    }
                },
                {
                    headers: {
                        "Authorization": `Bearer ${envVariables.FIRECRAWL_API_KEY}`,
                        "Content-Type": "application/json",
                    },
                }
            );

            const data = response?.data || {};
            if (data.content) {
                // Vectorize and store
                await this.vectorizeAndStore(data, "firecrawl_scrape", { url });

                // Store in database
                await appendToOSINTDump("firecrawl_scrape", data);
            }

            return {
                data: data,
                content: data.content || null,
                success: data.success || false
            };
        } catch (error) {
            console.error(`[OSINT] Firecrawl scrape failed:`, error.message);
            throw error;
        }
    }

    // ========== WORKFLOW ORCHESTRATION METHODS ==========

    async runFullWorkflow(inputType, value) {
        try {
            console.log(`[OSINT] Running full workflow for ${inputType}:`, value);

            const workflowId = await this.createWorkflow(inputType, value);
            console.log(`[OSINT] Workflow created with ID: ${workflowId}`);
            return await this.executeWorkflow(workflowId);
        } catch (error) {
            console.error("[OSINT] Error running full workflow:", error.message);
            throw error;
        }
    }

    async runSingleTask(apiIntent, value) {
        try {
            console.log(`[OSINT] Running single task: ${apiIntent}`);

            const task = {
                apiIntent,
                value,
                isLoading: true,
                result: {}
            };

            return await this.executeTask(task);
        } catch (error) {
            console.error("[OSINT] Error running single task:", error.message);
            throw error;
        }
    }

    // ========== EXISTING METHODS CONTINUE BELOW ==========
    async init() {
        try {
            console.log("[OSINT] Initializing OSINT...");
            this.sessionData = await getChatSessionData(this.sessionId);
            console.log("[OSINT] Session data fetched:", this.sessionData);
            if (!this.sessionData) {
                throw new Error("Session data not found");
            }
            this.statusUpdate({
                status: "OSINT Initialized",
                sessionId: this.sessionId,
                prompt: this.prompt,
                data: this.sessionData
            });
            this.osintNamespaces = this.sessionData?.options?.osintNamespaces;
            console.log("[OSINT] osintNamespaces:", this.osintNamespaces);

            if (!this.osintNamespaces || this.osintNamespaces === "") {
                this.statusUpdate("no vector store namespaces found for OSINT");
                console.log("[OSINT] No vector store namespaces found, creating new one...");
                await this.createNewOsintVectorStore();
            }

        } catch (error) {
            console.error("error creating OSINT", error.message)
            throw new Error(`Error Creating OSINT`)
        }
    }

    async createNewOsintVectorStore() {
        try {
            console.log("[OSINT] Creating new OSINT vector store...");
            // this.socket.emitLoadingStatus("Started New OSINT Job")
            this.statusUpdate("Started New OSINT Job");

            const newVectorIdData = await AddOsintNameSpaceToSession(this.sessionId);
            console.log("[OSINT] New vector ID data:", newVectorIdData);

            if (!newVectorIdData || !newVectorIdData.osintNamespace) {
                console.error("Failed to create new OSINT vector store namespace.");
                throw new Error("Failed to create new OSINT vector store namespace.");
            }

            this.osintNamespaces = newVectorIdData.osintNamespace;

            // Refresh session data to get the updated namespace
            this.sessionData = await getChatSessionData(this.sessionId);

            this.statusUpdate({
                status: "New OSINT Vector Store Created",
                osintNamespace: this.osintNamespaces
            });
            console.log("[OSINT] New osintNamespaces set:", this.osintNamespaces);
        } catch (error) {
            console.error("[OSINT] Error in createNewOsintVectorStore:", error.message);
            throw error; // Re-throw to prevent continuing with undefined namespace
        }
    } async searchPerson() {
        try {
            console.log("[OSINT] PDL person search with filters:", this.toolCallData);

            // Build PDL 'must' clauses for recognised keys
            const must = [];

            this.toolCallData.forEach(({ key, value }) => {
                const field = FIELD_MAP[key];
                if (!field) {
                    console.warn(`Unsupported key "${key}" – skipped`);
                    return;
                }
                must.push({ term: { [field]: value } });
            });

            if (!must.length) throw new Error("No valid filters supplied");

            const body = { query: { bool: { must } }, size: 10, dataset: "all" };

            const response = await axios.post(
                "https://api.peopledatalabs.com/v5/person/search",
                body,
                {
                    headers: {
                        "X-Api-Key": envVariables.PEOPLES_DATA_LAB_API_KEY,
                        "Content-Type": "application/json",
                    },
                }
            );

            const entries = response?.data?.data || [];
            if (entries.length > 0) {
                // Vectorize and store
                await this.vectorizeAndStore(entries, "pdl_person", { filters: this.toolCallData });

                // Store in database
                await appendToOSINTDump("pdl_person", entries);
            }

            return { data: entries, count: entries.length };

        } catch (error) {
            console.error("PDL person search failed:", error.message);
            throw error;
        }
    } async dehashedAndStore(query, page = 1) {
        try {
            console.log("[OSINT] Dehashed search:", { query, page });
            const apiKey = envVariables.DEHASHED_API_KEY;

            if (!apiKey) {
                console.warn("Dehashed API key not configured.");
                return null;
            }

            const response = await axios.post(
                'https://api.dehashed.com/v2/search',
                {
                    query: query,
                    page: page || 1,
                    size: 100,
                    regex: false,
                    wildcard: false,
                    de_dupe: false
                },
                {
                    headers: {
                        'Dehashed-Api-Key': apiKey,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const { entries } = response.data;
            if (!entries || !Array.isArray(entries)) {
                console.warn("No entries found in Dehashed response.");
                return { data: [], entries: [], count: 0 };
            }

            if (entries.length > 0) {
                // Vectorize and store
                await this.vectorizeAndStore(entries, "dehashed", { query, page });

                // Store in database
                await appendToOSINTDump("dehashed", entries);
            }

            return { data: entries, entries: entries, count: entries.length };

        } catch (error) {
            console.error("Dehashed search failed:", error.response?.data || error.message);
            throw error;
        }
    }

    // ========== SNOV.IO API METHODS ==========

    async getSnovAccessToken() {
        try {
            // Check if token exists and is still valid (with 5 minute buffer)
            const now = Date.now();
            if (this.snovAccessToken && this.snovTokenExpiry && now < (this.snovTokenExpiry - 300000)) {
                console.log("[SNOV] Using existing valid token");
                return this.snovAccessToken;
            }

            console.log("[SNOV] Refreshing access token...");
            const response = await axios.post('https://api.snov.io/v1/oauth/access_token', {
                grant_type: 'client_credentials',
                client_id: envVariables.SNOV_USER_ID,
                client_secret: envVariables.SNOV_SECRET_KEY
            });

            this.snovAccessToken = response.data.access_token;
            this.snovTokenExpiry = now + (3600 * 1000); // 1 hour from now

            console.log("[SNOV] New access token obtained, expires at:", new Date(this.snovTokenExpiry));
            return this.snovAccessToken;

        } catch (error) {
            console.error("[SNOV] Failed to get access token:", error.response?.data || error.message);
            throw new Error("Failed to authenticate with Snov.io API");
        }
    }
    async makeAuthenticatedSnovRequest(url, method = 'GET', data = null) {
        const token = await this.getSnovAccessToken();
        const config = {
            method,
            url,
            headers: {
                'Authorization': `Bearer ${token}`
            }
        };

        if (data && method !== 'GET') {
            if (data instanceof URLSearchParams) {
                // For form-urlencoded data
                config.headers['Content-Type'] = 'application/x-www-form-urlencoded';
                config.data = data.toString();
            } else {
                // For JSON data
                config.headers['Content-Type'] = 'application/json';
                config.data = data;
            }
        }

        return axios(config);
    }    // 1. Domain Search - Company Profile
    async startDomainSearch(domain) {
        try {
            console.log("[SNOV] Starting domain search for:", domain);
            const response = await this.makeAuthenticatedSnovRequest(
                'https://api.snov.io/v2/domain-search/start',
                'POST',
                { domain }
            );

            console.log(response.data, "----");
            const taskHash = extractTaskHash(response.data);
            this.statusUpdate({
                status: "Domain search started",
                taskHash,
                domain
            });

            return { task_hash: taskHash, task_type: "domain-search" };
        } catch (error) {
            console.error("[SNOV] Domain search failed:", error.response?.data || error.message);
            throw error;
        }
    }    // 2. Domain Search - Prospects
    async startDomainProspectsSearch(domain) {
        try {
            console.log("[SNOV] Starting domain prospects search for:", domain);
            const response = await this.makeAuthenticatedSnovRequest(
                'https://api.snov.io/v2/domain-search/prospects/start',
                'POST',
                { domain }
            );

            console.log(response.data, "----");
            const taskHash = extractTaskHash(response.data);
            this.statusUpdate({
                status: "Domain prospects search started",
                taskHash,
                domain
            });

            return { task_hash: taskHash, task_type: "domain-prospects" };
        } catch (error) {
            console.error("[SNOV] Domain prospects search failed:", error.response?.data || error.message);
            throw error;
        }
    }

    // 3. Domain Search - Domain Emails
    async startDomainEmailsSearch(domain) {
        try {
            console.log("[SNOV] Starting domain emails search for:", domain);
            const response = await this.makeAuthenticatedSnovRequest(
                'https://api.snov.io/v2/domain-search/domain-emails/start',
                'POST',
                { domain }
            );
            console.log(response.data, "----");
            const taskHash = extractTaskHash(response.data);
            this.statusUpdate({
                status: "Domain emails search started",
                taskHash,
                domain
            });

            return { task_hash: taskHash, task_type: "domain-emails" };
        } catch (error) {
            console.error("[SNOV] Domain emails search failed:", error.response?.data || error.message);
            throw error;
        }
    }

    // 4. Domain Search - Generic Contacts
    async startGenericContactsSearch(domain) {
        try {
            console.log("[SNOV] Starting generic contacts search for:", domain);
            const response = await this.makeAuthenticatedSnovRequest(
                'https://api.snov.io/v2/domain-search/generic-contacts/start',
                'POST',
                { domain }
            );

            console.log(response.data, "----");
            const taskHash = extractTaskHash(response.data);
            this.statusUpdate({
                status: "Generic contacts search started",
                taskHash,
                domain
            });

            return { task_hash: taskHash, task_type: "generic-contacts" };
        } catch (error) {
            console.error("[SNOV] Generic contacts search failed:", error.response?.data || error.message);
            throw error;
        }
    }    // 5. Email Finder by Name and Domain
    async startEmailsByDomainByName(contacts) {
        try {
            console.log("[SNOV] Starting emails by domain by name search for:", contacts);

            // Ensure each contact has required fields: first_name, last_name, domain
            const validContacts = contacts.map(contact => {
                if (!contact.first_name || !contact.last_name || !contact.domain) {
                    console.warn("[SNOV] Contact missing required fields:", contact);
                    throw new Error("Each contact must have first_name, last_name, and domain");
                }
                return {
                    first_name: contact.first_name,
                    last_name: contact.last_name,
                    domain: contact.domain
                };
            });

            const response = await this.makeAuthenticatedSnovRequest(
                'https://api.snov.io/v2/emails-by-domain-by-name/start',
                'POST',
                { rows: validContacts }
            );
            console.log(response.data, "----");
            const taskHash = extractTaskHash(response.data);
            this.statusUpdate({
                status: "Emails by domain by name search started",
                taskHash,
                contacts: validContacts
            });

            return { task_hash: taskHash, task_type: "emails-by-domain-by-name" };
        } catch (error) {
            console.error("[SNOV] Emails by domain by name search failed:", error.response?.data || error.message);
            throw error;
        }
    }    // 6. Add URL for Social Search
    async addUrlForSearch(url) {
        try {
            console.log("[SNOV] Adding URL for search:", url);
            const response = await this.makeAuthenticatedSnovRequest(
                'https://api.snov.io/v1/add-url-for-search',
                'POST',
                { url, social: true }
            );

            if (response.data) {
                // Vectorize and store
                await this.vectorizeAndStore(response.data, "snov_url_search", { url });

                // Store in database
                await appendToOSINTDump("snov_url_search", response.data);
            }

            this.statusUpdate({
                status: "URL added for search",
                url,
                result: response.data
            });

            return response.data;
        } catch (error) {
            console.error("[SNOV] Add URL for search failed:", error.response?.data || error.message);
            throw error;
        }
    }

    // 7. Get Emails from URL
    async getEmailsFromUrl(url) {
        try {
            console.log("[SNOV] Getting emails from URL:", url);
            const response = await this.makeAuthenticatedSnovRequest(
                'https://api.snov.io/v1/get-emails-from-url',
                'POST',
                { url, social: true }
            );

            if (response.data) {
                // Vectorize and store
                await this.vectorizeAndStore(response.data, "snov_emails_from_url", { url });

                // Store in database
                await appendToOSINTDump("snov_emails_from_url", response.data);
            }

            this.statusUpdate({
                status: "Emails retrieved from URL",
                url,
                result: response.data
            });

            return response.data;
        } catch (error) {
            console.error("[SNOV] Get emails from URL failed:", error.response?.data || error.message);
            throw error;
        }
    }// 8. Get Profile by Email
    async getProfileByEmail(email) {
        try {
            console.log("[SNOV] Getting profile by email:", email);
            const response = await this.makeAuthenticatedSnovRequest(
                'https://api.snov.io/v1/get-profile-by-email',
                'POST',
                { email }
            );

            if (response.data) {
                // Vectorize and store
                await this.vectorizeAndStore(response.data, "snov_profile", { email });

                // Store in database
                await appendToOSINTDump("snov_profile", response.data);
            }

            this.statusUpdate({
                status: "Profile retrieved by email",
                email,
                result: response.data
            });

            return response.data;
        } catch (error) {
            console.error("[SNOV] Get profile by email failed:", error.response?.data || error.message);
            throw error;
        }
    }    // 9. Get Domain Emails Count (Free)
    async getDomainEmailsCount(domain) {
        try {
            console.log("[SNOV] Getting domain emails count for:", domain);
            const response = await this.makeAuthenticatedSnovRequest(
                'https://api.snov.io/v1/get-domain-emails-count',
                'POST',
                { domain }
            );

            if (response.data) {
                // Vectorize and store
                await this.vectorizeAndStore(response.data, "snov_domain_count", { domain });

                // Store in database
                await appendToOSINTDump("snov_domain_count", response.data);
            }

            this.statusUpdate({
                status: "Domain emails count retrieved",
                domain,
                count: response.data.result
            });

            return response.data;
        } catch (error) {
            console.error("[SNOV] Get domain emails count failed:", error.response?.data || error.message);
            throw error;
        }
    }    // 10. Company Domain by Name
    async startCompanyDomainByName(names) {
        try {
            console.log("[SNOV] Starting company domain by name search for:", names);
            const body = new URLSearchParams();
            names.forEach(name => body.append('names[]', name));

            const response = await this.makeAuthenticatedSnovRequest(
                'https://api.snov.io/v2/company-domain-by-name/start',
                'POST',
                body
            );

            console.log(response.data, "----");
            const taskHash = extractTaskHash(response.data);
            this.statusUpdate({
                status: "Company domain by name search started",
                taskHash,
                names
            });

            return { task_hash: taskHash, task_type: "company-domain-by-name" };
        } catch (error) {
            console.error("[SNOV] Company domain by name search failed:", error.response?.data || error.message);
            throw error;
        }
    }    // 11. LinkedIn Profiles by URLs
    async startLinkedInProfilesByUrls(urls) {
        try {
            console.log("[SNOV] Starting LinkedIn profiles by URLs search for:", urls);
            const body = new URLSearchParams();
            urls.forEach(url => body.append('urls[]', url));

            const response = await this.makeAuthenticatedSnovRequest(
                'https://api.snov.io/v2/li-profiles-by-urls/start',
                'POST',
                body
            );

            console.log(response.data, "----");
            const taskHash = extractTaskHash(response.data);
            this.statusUpdate({
                status: "LinkedIn profiles by URLs search started",
                taskHash,
                urls
            });

            return { task_hash: taskHash, task_type: "li-profiles-by-urls" };
        } catch (error) {
            console.error("[SNOV] LinkedIn profiles by URLs search failed:", error.response?.data || error.message);
            throw error;
        }
    }

    // Generic polling method for all async tasks
    async pollSnovTask(taskHash, taskType, maxAttempts = 100, intervalMs = 10000) {
        try {
            console.log("[SNOV] Starting to poll task:", taskHash, "type:", taskType);

            // Map task types to their result endpoints
            const endpointMap = {
                // Domain-search family
                'domain-search': `https://api.snov.io/v2/domain-search/result/${taskHash}`,
                'domain-prospects': `https://api.snov.io/v2/domain-search/prospects/result/${taskHash}`,
                'domain-emails': `https://api.snov.io/v2/domain-search/domain-emails/result/${taskHash}`,
                'generic-contacts': `https://api.snov.io/v2/domain-search/generic-contacts/result/${taskHash}`,

                // Enrichment / finder family
                'emails-by-domain-by-name': `https://api.snov.io/v2/emails-by-domain-by-name/result?task_hash=${taskHash}`,
                'company-domain-by-name': `https://api.snov.io/v2/company-domain-by-name/result?task_hash=${taskHash}`,
                'li-profiles-by-urls': `https://api.snov.io/v2/li-profiles-by-urls/result?task_hash=${taskHash}`
            };

            const endpoint = endpointMap[taskType];
            if (!endpoint) {
                throw new Error(`Unknown task type: ${taskType}`);
            }

            for (let attempt = 1; attempt <= maxAttempts; attempt++) {
                console.log(`[SNOV] Polling attempt ${attempt}/${maxAttempts} for task: ${taskHash} (${taskType})`);

                try {
                    const response = await this.makeAuthenticatedSnovRequest(endpoint);

                    if (response.data && response.data.success !== false) {
                        console.log("[SNOV] Task completed successfully:", taskHash);

                        this.statusUpdate({
                            status: "Snov task completed",
                            taskHash,
                            taskType,
                            result: response.data
                        });

                        return response.data;
                    }

                } catch (pollError) {
                    if (pollError.response?.status === 404) {
                        console.log(`[SNOV] Task not ready yet, waiting ${intervalMs}ms...`);
                    } else {
                        console.error("[SNOV] Polling error:", pollError.response?.data || pollError.message);
                    }
                }                // Wait before next attempt
                if (attempt < maxAttempts) {
                    await new Promise(resolve => setTimeout(resolve, intervalMs));
                }
            }

            throw new Error(`Task ${taskHash} (${taskType}) did not complete within ${maxAttempts} attempts`);

        } catch (error) {
            console.error("[SNOV] Polling failed:", error.message);
            throw error;
        }
    }

    // Convenience method to start a task and poll for results
    async runSnovTaskWithPolling(taskStarter, ...args) {
        try {
            const result = await taskStarter.apply(this, args);

            if (result && result.task_hash && result.task_type) {
                console.log(`[SNOV] Starting polling for task: ${result.task_hash} (${result.task_type})`);
                const polledResult = await this.pollSnovTask(result.task_hash, result.task_type);

                // Vectorize and store the polled result
                if (polledResult) {
                    await this.vectorizeAndStore(polledResult, "snov", {
                        taskHash: result.task_hash,
                        taskType: result.task_type
                    });

                    // Store in database
                    await appendToOSINTDump("snov", polledResult);
                }

                return polledResult;
            }

            return result;
        } catch (error) {
            console.error("[SNOV] Task with polling failed:", error.message);
            throw error;
        }
    }

    // ========== END SNOV.IO API METHODS ==========

    statusUpdate(data) {
        console.log("[OSINT] Status Update:", data);
    }
}