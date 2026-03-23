import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import countTokens, { trimMessages } from "../../../utils/chatHistoryTokenLimiter.js";
import { intentDetectionCategory, intentModelToSystemPrompt, longMemoryToken, shortMemoryToken } from "../../../config/constants.js";
import { noPersonaInsideSuperiorPersonaError } from "../../../content/error.js";
import { getRedisData, setRedisData } from "../../../db/connections/redis.js";
import { getChatSessionData } from "../../../db/services/exploitationStore/getChatSessionData.js";
import { getChatData } from "../../../db/services/getChatData.js";
import { getFileOfChat } from "../../../db/services/getFilesOfChat.js";
import { getPersonalKnowledgeCollection } from "../../../db/services/personalKnowledge/collection/getPersonalKnowledgeCollection.db.js";
import { getIsUserPersonalProfileComplete } from "../../../db/services/personalProfile/getIsUserPersonalProfileComplete.js";
import { getUserPersonalProfileDb } from "../../../db/services/personalProfile/getUserPersonalProfile.db.js";
import { storeChat } from "../../../db/services/storeChats.js";
import { getWorkflowById } from "../../../db/services/userSavedWorkflow/getWorkflowById.db.js";
import { generateFullProfileParagraph, wrapWithRetry } from "../../../utils/utils.js";
import { checkUserExploitationModule } from "../../checkUserExploitationModule.js";
import { exploitationLoggingModule } from "../../exploitationLoggingModule.js";
import FileUploadKnowledgeModule from "../../fileUploadKnowledge/getFileUploadKnowledgeModule.js";
import { chatMemoryDataPrefix, knowledgeDataPrefix } from "../chat/SYSTEM_PROMPT.js";
import { inputGuardrail } from "../guardrails/inputGuardrails.js";
import { createAgenticAutomationTool } from "../tools/createAgenticAutomation.js";
import { createVisualizationTool } from "../tools/createVisualizationTool.js";
import deepResearchTool from "../tools/deepResearchTool.js";
import fileDataTool from "../tools/fileDataSearchTool.js";
import { alphaFoldTool } from "../tools/materialScience/alphafold.js";
import { createNewOsint, getOsintData } from "../tools/osint.js";
import { createNewVectorScrapperJob } from "../tools/personalKnowledge/createNewVectorScrapperJob.js";
import { getUserVectorStore } from "../tools/personalKnowledge/getUserVectorStores.js";
import { userPersonalKnowledgeTool } from "../tools/personalKnowledge/userPersonalKnowledge.js";
// import getKnowledgeGraph from "../tools/getKnowledgeGraph.js";
import quickSearchTool from "../tools/quickSearchTool.js";
import UrlScraperTool from "../tools/UrlScraperTool.js";
import vectorStoreDataTool from "../tools/vectorStoreDataTool.js";
import { validatorAgent } from "../validatorAgent.js";
import { anthropicLLm, openaiLLm } from "../llms.js";
import { CLAUDE_4, GPT4_1, GPT4_1_NANO } from "../llmModels.js";
import { intentDetectionSchema, isVerboseSection, verboseSection } from "../../../config/Schema.js";
import { framework } from "./framework.js";
import { polygonIO } from "../../rest/polygon/api.js";
import createDocument from "../tools/createDocument.js";
import financialRealtimedata from "../tools/FinancialRealtimeData.js";
import crawlWebPage from "../tools/crawlWebPage.js";
import { logCost } from "./costLogger.js";
const errorMsg = "Error Occured : "

export class userContext {
    constructor({
        userId = null,
        socket = null,
        sessionId = null,
        collectionIds = [],
        prompt = "",
        workflowId = -1, // Default to -1 if not provided
        isAdmin = false,
        modeConfig = {},
        conversationId = null, // Optional conversation ID
        intentModel = [], // Optional intent model
        persistantAgent = false
    }) {
        console.log(intentModel, "is the intent model selected by user.")
        if (!userId || !socket) {
            throw new Error("userId and socket are required parameters");
        }
        // init
        this.userId = userId;
        this.socket = socket;
        this.sessionId = sessionId || null; // Optional session ID
        this.sessionData = null; // Session data, initialized to null
        this.osintNamespaces = null;
        this.collectionIds = collectionIds;
        this.collectionName = []
        this.prompt = prompt;
        this.workflowId = workflowId; // Workflow ID, default to -1 if not provided
        this.isAdmin = isAdmin; // Admin status, default to false if not provided
        this.modeConfig = modeConfig
        this.allTools = []
        this.intentModel = intentModel;
        this.citations = [];
        this.gatheredResponse = ""
        this.cot = "";
        this.strSimulationContent = ""
        this.simulationResp = []
        this.isUserPersonalProfileCompletedFlag = false;
        this.cotSearchData = ""
        this.cotVData = ""
        this.cotFileData = ""
        this.cotPersonalKnowledge = ""
        this.swarmCitations = []
        this.controller = new AbortController();
        this.conversationId = conversationId || this.socket.conversationId; // Use provided conversation ID or socket's conversation ID
        this.globalSystemPrompt = []
        this.intermFrameworks = ""
        this.images = []
        this.chatHistory = []
        // verbosity
        this.verboseSection = [] // list of sections for verbose
        this.isVerbosity = false
        this.currSection = 0 // current section that is being processed
        this.leftOverAnswer = [] // ai worked on list of sections in the from verboseSection
        this.persistantAgent = persistantAgent; // whether this is persistant agent or not
        /*      
        ==================User Context Data========================
        */

        // file data
        this.fileDataNamespace = "";
        this.isFileData = false;

        // user context
        this.processedChatHistory = "no chat memory , continue without chat memory";
        this.longerProcessedChatHistory = "no chat memory , continue without chat memory";

        // personal knowledge data
        this.personalKnowledgeData = "no personal knowledge data, continue without personal knowledge data";

        // workflow data
        this.workflowData = "no workflow data, continue without workflow data";

        // knowledge data
        //    personal profile
        this.personalProfileData = ""

        this.intentModel && this.intentModel.length > 0 && this.intentModel.forEach((intent) => {
            const prompt = intentModelToSystemPrompt.find((item) => item.value === intent);
            if (!prompt) {
                console.warn(`No prompt found for intent: ${intent}`);
                return;
            }
            this.globalSystemPrompt.push({
                role: "system",
                content: `intent model : ${prompt.prompt}`
            })
            console.log(`Added intent model prompt for: ${intent}`);
        })

        /*
            HELIOS Framework State
        */

        // helios metadata
        this.HELIOS_Metadata = {};
        this.HELIOS_selfImproved = "";
        this.HELIOS_Complexity = 0;
        // search data
        this.HELIOS_SearchData = "";
        // RAG data
        this.HELIOS_RAGData = "";
        // execution agent
        this.HELIOS_Execution_Plan = "";
        this.HELIOS_Exe_agent_Response = "";
        // audit agent
        this.HELIOS_Audit_Plan = "";
        this.HELIOS_Aud_agent_Response = "";
        // final answer
        this.HELIOS_finalAnswer = "";
    }

    wrapUserContext(fn) {
        // Returns a function that, when called, passes the userContext instance and any arguments to fn
        return (...args) => {
            if (this.controller.signal.aborted) {
                console.log("SSE polling aborted, skipping function execution");
                return;
            }
            return fn(this, ...args);
        };
    }

    abortSSEPolling() {
        // poll redis
        const redisKey = `conversation:${this.conversationId}`;
        const abortPollingInterval = setInterval(async () => {
            const redisData = await getRedisData(redisKey);
            if (redisData && redisData.isCompleted) {
                clearInterval(abortPollingInterval);
            }
            if (redisData && redisData.isAbort) {
                clearInterval(abortPollingInterval);
                this.controller.abort();
                this.socket.emit("successAbort", {
                    isSuccess: true,
                })
                this.socket.emitFinish();

                return;
            }
        }, 1500); // Poll every second

    }
    async compileUserContext() {
        try {
            /* ---------- helper to time one async function ---------- */
            const timeIt = async (label, fn) => {
                const t0 = Date.now();          // start timestamp (ms)
                const result = await fn();      // run the async function
                console.log(`${label.padEnd(20)} ${Date.now() - t0} ms`);
                return result;
            };

            /* ---------- overall timer ---------- */
            const overallStart = Date.now();
            const isExploiting = await this.inputGuardrail()
            console.log(isExploiting, "asdjkaslkdjaslkdjalskd")
            if (isExploiting == true) {
                this.socket.emitFinish();
                this.abortSSEPolling();
                return {
                    isExploiting: true,
                };
            }

            const intentDetectionWithRetry = wrapWithRetry(async () => await this.intentFinder(), 3, 1000);
            // const verboseFinderWithRetry = wrapWithRetry(async () => await this.verbosityFinder(), 3, 1000);
            const verboseFinderWithRetry = wrapWithRetry(async () => { }, 3, 1000);
            const [
                chatMemory,
                fileData,
                // personalKnowledgeData,
                workflowData,
                sessionData,
                _, __, ___
            ] = await Promise.all([
                timeIt('chatContext', () => this.getUserChatContext()),
                timeIt('fileData', () => this.getFileData()),
                // timeIt('personalKnowledge', () => this.getUserInternalKnowledge()),
                timeIt('workflowData', () => this.getWorkflowData()),
                timeIt('getUserSessionContext', () => this.getUserSessionContext()),
                // timeIt('personal profile', () => this.personalProfileDataFn()),
                timeIt('storeUserChat', () => storeChat(this.sessionId, {
                    type: "human",
                    content: this.prompt || "Nothing Here!",
                })),
            ]);

            const [intentData, verboseSection] = await Promise.all([
                await intentDetectionWithRetry(),
                await verboseFinderWithRetry()
            ]);

            console.log("got Session Data", this.sessionData);
            console.log("chatMemory", chatMemory);
            console.log("fileData", fileData);
            // console.log("personalKnowledgeData", personalKnowledgeData);
            console.log("workflowData", workflowData);
            console.log("all .this", {
                userId: this.userId,
                sessionId: this.sessionId,
                collectionIds: this.collectionIds,
                prompt: this.prompt,
                workflowId: this.workflowId,
                processedChatHistory: this.processedChatHistory,
                longerProcessedChatHistory: this.longerProcessedChatHistory,
                isFileData: this.isFileData,
                fileDataNamespace: this.fileDataNamespace,
                // personalKnowledgeData: this.personalKnowledgeData,
                workflowData: this.workflowData,
                personalProfile: this.personalProfileData
            }, `compileUserContext total ${Date.now() - overallStart} ms`)

            return {
                processedChatHistory: this.processedChatHistory,
                longerProcessedChatHistory: this.longerProcessedChatHistory,
                isFileData: this.isFileData,
                fileDataNamespace: this.fileDataNamespace,
                // personalKnowledgeData: this.personalKnowledgeData,
                knowledgeData: this.knowledgeData,
                workflowData: this.workflowData
            }
        } catch (error) {
            console.error("Error in compileUserContext:", error);
            this.errorEvent(errorMsg + "Can't Compile User Context : " + error, false);
            this.abortSSEPolling();

        }
    }

    initializeAllTools() {
        // TODO: make it wrapper
        // const alphafoldUniProt = queryUniProt(this.socket);

        // functions requires wrapper
        // dont reorder this 
        let wrappingFn = [
            quickSearchTool,
            vectorStoreDataTool,
            // deepResearchTool,
            createAgenticAutomationTool,
            createNewVectorScrapperJob,
            // createFinancialModelTool,
            createVisualizationTool,
            getUserVectorStore,
            // UrlScraperTool,
            financialRealtimedata,
            // crawlWebPage,
            createDocument,
            alphaFoldTool,

            // getKnowledgeGraph
        ]
        if (this.isFileData) {
            wrappingFn = [
                ...wrappingFn,
                fileDataTool
            ]
        }
        if (this.collectionIds && this.collectionIds.length > 0) {
            wrappingFn = [
                userPersonalKnowledgeTool,
                ...wrappingFn
            ]
        }
        console.log()
        if (this.osintNamespaces && this.osintNamespaces !== "") {
            wrappingFn = [
                ...wrappingFn,
                getOsintData
            ];
        }
        // else {
        console.log("[context] OSINT namespace is empty, creating new OSINT instance", this.osintNamespaces);

        wrappingFn = [
            ...wrappingFn,
            createNewOsint
        ];
        // }
        this.allTools = wrappingFn.map(fn => fn(this))

        return this.allTools;
    }

    getSelectedTools({
        varient = "all",
        custom = { includeTools: [], excludeTools: [] }
    } = {}) {
        console.log(this.allTools.map(tool => tool.name), "is the list of tools that we have right now!");

        let result = [...this.allTools];

        if (custom?.includeTools?.length > 0) {
            result = result.filter(tool => custom.includeTools.includes(tool.name));
        }

        if (custom?.excludeTools?.length > 0) {
            result = result.filter(tool => !custom.excludeTools.includes(tool.name));
        }

        if (varient && varient !== "") {
            if (varient === "all") {
                // no change, result already = allTools
            }
            if (varient === "agents") {
                const selectedTools = [
                    "Internet_Quick_Search",
                    "url_scraper_tool",
                    "crawl_page_tool",
                    "alphafold_tool",
                    "vector_database_knowledge_base",
                    "get_file_data",
                    "user_knowledge_block_or_vector_store"
                ];
                result = result.filter(tool => selectedTools.includes(tool.name));
            }
            if (varient === "finalContinueAgent") {
                const selectedTools = [
                    "Internet_Quick_Search",
                    "user_knowledge_block_or_vector_store",
                    "get_file_data",
                    "crawl_page_tool",
                ];
                result = result.filter(tool => selectedTools.includes(tool.name));
            }
        }

        return result;
    }
    async summarize({ chats, sessionId, type = 'short' }) {
        try {
            this.socket.emitLoadingStatus("Summarizing Conversation");
            const llm = anthropicLLm(CLAUDE_4);

            // Get the previous summary for this specific type (short or long)
            const summaryKey = `chatSummary:${sessionId}:${type}`;
            const previousSummary = await getRedisData(summaryKey);
            const chatsToSummarize = JSON.stringify(chats);

            // If we have a previous summary, ask LLM to build upon it
            const systemPrompt = previousSummary
                ? `You are a summary agent. You need to capture user preference and user's conversation in concise format. Here is the previous summary: ${previousSummary}. Now add the new conversation details to this summary, creating a cumulative summary.`
                : `You are a summary agent. You need to capture user preference and user's conversation in concise format.`;

            const summary = await llm.invoke([
                new SystemMessage(systemPrompt),
                new HumanMessage(`Here are the new chats to summarize: ${chatsToSummarize}`),
            ], {
                timeout: 1000 * 120
            })

            if (!summary || summary?.content === "") {
                throw new Error("Invalid response from LLM for summarized");
            }

            const currentSummary = summary.content;

            // Store the cumulative summary (LLM already merged it with previous context)
            await setRedisData({
                key: summaryKey,
                value: currentSummary,
                expiryInSeconds: 60 * 60 * 24 * 30
            }); // 30 days expiry

            console.log(`[${type}] summary generated from ${chats.length} chats`);
            return `<summary>Summary of ${chats.length} trimmed chats (${type}): ${currentSummary}</summary>`;
        } catch (error) {
            console.error(errorMsg + "Can't Access Chat History for summarized: " + error);
            return "no summary"
        }
    }

    async getUserChatContext(sessionId) {
        async function trimMessages(argsMessage, tokenLimit, lastSummarizedIndex = -1) {
            const KEEP_FIRST = 10;  // Keep first 10 messages for initial context
            const KEEP_LAST = 5;    // Keep last 5 messages for recent context (protects last 2-3 conversations)
            const BUFFER_CONVERSATIONS = 5; // Create buffer space for 5 future conversations
            const bufferMessages = BUFFER_CONVERSATIONS * 2; // ~10 messages

            const messages = argsMessage.map((i, index) => ({
                ...i,
                chatNum: index + 1,
            }));

            if (messages.length <= 15) return { messages, trimmed: [], needsSummary: false };

            let tokenCounts = messages.map((msg) => countTokens(JSON.stringify(msg)));
            let totalTokens = tokenCounts.reduce((acc, c) => acc + c, 0);
            const trimmed = [];

            while (totalTokens > tokenLimit && messages.length > (KEEP_FIRST + KEEP_LAST + 1)) {
                // Calculate the middle section boundaries
                const middleStart = KEEP_FIRST;
                const middleEnd = messages.length - KEEP_LAST;

                let trimIndex = middleStart;
                let trimmedCount = 0;

                // First pass: trim until we're under limit
                while (trimIndex < middleEnd && totalTokens > tokenLimit) {
                    // Skip existing summary messages
                    if (messages[trimIndex].type === "system" && messages[trimIndex].message.includes("<summary>")) {
                        trimIndex++;
                        continue;
                    }

                    // Only add to trimmed if not already summarized
                    if (trimIndex > lastSummarizedIndex) {
                        trimmed.push(messages[trimIndex]);
                    }

                    totalTokens -= tokenCounts[trimIndex];
                    messages[trimIndex] = {
                        type: "system",
                        message: `chat number {${trimIndex + 1}}`,
                        chatIndex: `chat index {${trimIndex + 1}}`,
                    };
                    trimIndex++;
                    trimmedCount++;
                }

                // Second pass: trim ADDITIONAL messages to create buffer space for future chats
                console.log(`[buffer creation] Trimming ${bufferMessages} additional messages for buffer space`);
                let bufferTrimCount = 0;
                while (trimIndex < middleEnd && bufferTrimCount < bufferMessages) {
                    // Skip existing summary messages
                    if (messages[trimIndex].type === "system" && messages[trimIndex].message.includes("<summary>")) {
                        trimIndex++;
                        continue;
                    }

                    // Add to trimmed for summarization (even if already under token limit)
                    if (trimIndex > lastSummarizedIndex) {
                        trimmed.push(messages[trimIndex]);
                    }

                    totalTokens -= tokenCounts[trimIndex];
                    messages[trimIndex] = {
                        type: "system",
                        message: `chat number {${trimIndex + 1}}`,
                        chatIndex: `chat index {${trimIndex + 1}}`,
                    };
                    trimIndex++;
                    bufferTrimCount++;
                }

                console.log(`[trimming stats] Trimmed for overflow: ${trimmedCount}, Trimmed for buffer: ${bufferTrimCount}, Total trimmed: ${trimmed.length}`);

                // Remove the placeholder messages from the middle section
                messages.splice(middleStart, trimIndex - middleStart);

                // Recalculate token counts
                tokenCounts = messages.map((msg) => countTokens(JSON.stringify(msg)));
                totalTokens = tokenCounts.reduce((acc, c) => acc + c, 0);
            }
            console.log({ messages, trimmed, needsSummary: trimmed.length > 0 }, "chat memory summary");
            return { messages, trimmed, needsSummary: trimmed.length > 0 };
        }

        function formatChatSections(chatHistory) {
            const len = chatHistory.length;
            const splitSize = Math.ceil(len / 3);
            const past = chatHistory.slice(0, splitSize);
            const middle = chatHistory.slice(splitSize, splitSize * 2);
            const recent = chatHistory.slice(splitSize * 2);

            const formatBlock = (block, label, markLast = false) =>
                [`<${label}>`]
                    .concat(
                        block.map((curr, idx) => {
                            const isLast = markLast && idx === block.length - 1;
                            const lastMark = isLast
                                ? " <last and most recent conversation if this includes any follow up question and user is intenting to get that then focus this followup question..>"
                                : "";
                            return `Role :(${curr?.type || "unknown"}) : ${curr?.message || ""}${lastMark}`;
                        })
                    )
                    .concat([`</${label}>`])
                    .join("\n");

            return [
                formatBlock(past, "PAST_CONTEXT"),
                formatBlock(middle, "MID_CONTEXT"),
                formatBlock(recent, "RECENT_CONTEXT", true),
            ].join("\n\n");
        }

        function mergeWithSummary(messages, summary) {
            if (!summary) return messages;

            const len = messages.length;
            const oneThird = Math.floor(len / 3);

            const head = messages.slice(0, oneThird);
            const tail = messages.slice(-oneThird);
            const merged = [
                ...head,
                { type: "system", message: summary },
                ...tail,
            ];
            return merged;
        }

        try {
            const data = await getChatData(this.sessionId);
            const chatHistory = data.map((i) => ({
                type: i.message.type,
                message: i.message.content,
            }));
            console.log("Original chat messages:", chatHistory, data, this.sessionId);
            this.chatHistory = chatHistory;
            // Get last summarized indices from Redis
            const summaryMetadata = await getRedisData(`chatSummaryMetadata:${this.sessionId}`) || {
                lastSummarizedIndexShort: -1,
                lastSummarizedIndexLong: -1
            };

            const [
                { messages: shortTrimmed, trimmed: shortRemoved },
                { messages: longTrimmed, trimmed: longRemoved },
            ] = await Promise.all([
                trimMessages(chatHistory, shortMemoryToken, summaryMetadata.lastSummarizedIndexShort),
                trimMessages(chatHistory, longMemoryToken, summaryMetadata.lastSummarizedIndexLong),
            ]);

            console.log("Short trimmed messages:", shortTrimmed, " with removed:", shortRemoved);
            console.log("Long trimmed messages:", longTrimmed, " with removed:", longRemoved);

            // Helper function to get additional chats for buffer space (exclude last 2 conversations)
            const getChatsForSummarization = (allChats, removedChats, lastSummarizedIdx) => {
                if (removedChats.length === 0) return [];

                // Calculate how many more chats we need to summarize to create buffer
                // Assume average 2 messages per conversation (user + AI)
                const BUFFER_CONVERSATIONS = 5; // Buffer for 5 future conversations
                const PROTECT_LAST_CONVERSATIONS = 2; // Never summarize last 2 conversations
                const bufferMessages = BUFFER_CONVERSATIONS * 2; // ~10 messages
                const protectLastMessages = PROTECT_LAST_CONVERSATIONS * 2; // ~4 messages

                // Find the safe boundary (don't touch last N conversations)
                const safeEndIndex = allChats.length - protectLastMessages;

                // Get additional chats from the middle section, after lastSummarizedIdx
                const additionalChats = [];
                for (let i = lastSummarizedIdx + 1; i < safeEndIndex && additionalChats.length < bufferMessages; i++) {
                    const chat = allChats[i];
                    // Ensure chat has chatNum property
                    if (!chat.chatNum) {
                        chat.chatNum = i + 1; // Add chatNum if missing (1-indexed)
                    }
                    // Skip if already in removedChats
                    if (!removedChats.find(c => c.chatNum === chat.chatNum)) {
                        additionalChats.push(chat);
                    }
                }

                // Combine removed chats + additional buffer chats
                const allChatsToSummarize = [...removedChats, ...additionalChats];
                console.log(`[summarization buffer] Removed: ${removedChats.length}, Additional buffer: ${additionalChats.length}, Total to summarize: ${allChatsToSummarize.length}`);

                return allChatsToSummarize;
            };

            // Get chats to summarize with buffer space (exclude last 2 conversations)
            const shortChatsToSummarize = getChatsForSummarization(
                chatHistory,
                shortRemoved,
                summaryMetadata.lastSummarizedIndexShort
            );
            const longChatsToSummarize = getChatsForSummarization(
                chatHistory,
                longRemoved,
                summaryMetadata.lastSummarizedIndexLong
            );

            // Only summarize if there are new chats to summarize
            const [shortSummary, longSummary] = await Promise.all([
                shortChatsToSummarize.length ? this.summarize({
                    chats: shortChatsToSummarize,
                    sessionId: this.sessionId,
                    type: 'short'
                }) : "",
                longChatsToSummarize.length ? this.summarize({
                    chats: longChatsToSummarize,
                    sessionId: this.sessionId,
                    type: 'long'
                }) : "",
            ]);

            // Update last summarized indices if we generated new summaries
            if (shortChatsToSummarize.length > 0 || longChatsToSummarize.length > 0) {
                // Update to the highest index that was summarized (excluding last 2 conversations)
                const PROTECT_LAST_CONVERSATIONS = 2;
                const protectLastMessages = PROTECT_LAST_CONVERSATIONS * 2;
                const maxSafeIndex = chatHistory.length - protectLastMessages - 1;

                // chatNum is 1-indexed, so we need to subtract 1 to get 0-indexed array position
                const newLastIndexShort = shortChatsToSummarize.length > 0
                    ? Math.min(
                        Math.max(...shortChatsToSummarize.map(c => (c.chatNum || 0) - 1)),
                        maxSafeIndex
                    )
                    : summaryMetadata.lastSummarizedIndexShort;

                const newLastIndexLong = longChatsToSummarize.length > 0
                    ? Math.min(
                        Math.max(...longChatsToSummarize.map(c => (c.chatNum || 0) - 1)),
                        maxSafeIndex
                    )
                    : summaryMetadata.lastSummarizedIndexLong;

                console.log(`[metadata update] Short: ${summaryMetadata.lastSummarizedIndexShort} -> ${newLastIndexShort}, Long: ${summaryMetadata.lastSummarizedIndexLong} -> ${newLastIndexLong}`);

                await setRedisData({
                    key: `chatSummaryMetadata:${this.sessionId}`,
                    value: {
                        lastSummarizedIndexShort: newLastIndexShort,
                        lastSummarizedIndexLong: newLastIndexLong
                    },
                    expiryInSeconds: 60 * 60 * 24 * 30 // 30 days
                });
            }

            const shortMerged = mergeWithSummary(shortTrimmed, shortSummary);
            const longMerged = mergeWithSummary(longTrimmed, longSummary);

            const shortProcessedChatHistory = formatChatSections(shortMerged);
            const longProcessedChatHistory = formatChatSections(longMerged);

            console.log("shortProcessedChatHistory\n", shortProcessedChatHistory);
            console.log("longProcessedChatHistory\n", longProcessedChatHistory);
            this.processedChatHistory = chatMemoryDataPrefix + shortProcessedChatHistory;
            this.longerProcessedChatHistory = chatMemoryDataPrefix + longProcessedChatHistory;
            return {
                processedChatHistory: chatMemoryDataPrefix + shortProcessedChatHistory,
                longerProcessedChatHistory: chatMemoryDataPrefix + longProcessedChatHistory,
            };
        } catch (error) {
            console.error(errorMsg + "Can't Access Chat History : " + error);
            return {
                processedChatHistory: "no chat memory , continue without chat memory",
                longerProcessedChatHistory: "no chat memory , continue without chat memory",
            };
        }
    }


    // get the file data from sessionId
    async getFileData() {
        try {
            const fileDataOfUser = await getFileOfChat(this.sessionId);
            if (fileDataOfUser) {
                this.isFileData = true;
                this.fileDataNamespace = fileDataOfUser.namespace || "";
                console.log("file data namespace", this.fileDataNamespace);
            }
            return {
                isFileData: this.isFileData,
                fileDataNamespace: this.fileDataNamespace,
            }
        } catch (error) {

            this.errorEvent(errorMsg + "Can't Access File Data : " + error, false)
            return {
                isFileData: false,
                fileDataNamespace: "",
            }
        }
    }

    // get the user internal knowledge using collectionIds 
    async getUserInternalKnowledge() {
        try {
            const collectionIds = this.collectionIds;
            console.log("collectionIds", collectionIds);
            if (Array.isArray(collectionIds) && collectionIds.length > 0) {
                let collectionName = []
                collectionName = await getPersonalKnowledgeCollection(collectionIds);
                this.collectionName = []
                console.log("collectionName", collectionName);
                let redisPersonalKnowledgeKey = `userPersonalKnowledge:${this.userId}`;
                let cachedPersonalKnowledge = await getRedisData(redisPersonalKnowledgeKey);
                if (cachedPersonalKnowledge) {
                    const isValid = await validatorAgent({
                        userQuery: this.prompt || "",
                        knowledgeGraph: JSON.stringify(cachedPersonalKnowledge) || "",
                        chatContext: this.processedChatHistory || "",
                    });
                    console.log("personal knowledge validation result:", isValid);
                    if (isValid) {
                        this.personalKnowledgeData = cachedPersonalKnowledge;
                        return cachedPersonalKnowledge;
                    }
                }

                const personalKnowledgeDataPromise = collectionIds.map(async (collectionId, index) => {
                    console.log("Processing collection ID:", collectionId, "with", collectionId, "VDB");
                    const fileModule = new FileUploadKnowledgeModule(String(collectionId));
                    await fileModule.init();
                    const collection = collectionName[index];
                    const data = await fileModule.fileKnowledge();
                    return {
                        knowledgeGraphStr: data.knowledgeGraphStr || "",
                        vectorData: `Knowledge Block Name is <${collection}>` + data.vectorData || "" + `Knowledge Block <${collection} /> End `
                    };
                });

                console.log("gathering knowledge for", collectionIds, "collection ids");

                const data = await Promise.all(personalKnowledgeDataPromise);
                await setRedisData({
                    key: redisPersonalKnowledgeKey,
                    value: JSON.stringify(data),
                    expiryInSeconds: 60 * 60 * 24, // 24 hours
                });
                console.log("personal knowledge data q213", data);
                // Always assign to personalKnowledgeData
                this.personalKnowledgeData = data || " ";
                return data;
            }
            this.personalKnowledgeData = "no personal knowledge data, continue without personal knowledge data";
            return {
                personalKnowledgeData: "no personal knowledge data, continue without personal knowledge data",
            };
        } catch (error) {
            this.errorEvent(errorMsg + "Can't Access Personal Knowledge Data : " + error, false);
            return {
                personalKnowledgeData: "no personal knowledge data, continue without personal knowledge data",
            };
        }
    }

    // get the workflow data using workflowId
    async getWorkflowData() {
        const workflowId = this.workflowId;
        if (workflowId && workflowId !== -1) {
            this.socket.emitLoadingStatus("Analyzing Selected Workflow");
            const cachedWorkflow = await getRedisData(`workflow:${workflowId}`);
            if (cachedWorkflow) {
                console.log("cached workflow", cachedWorkflow);
                this.workflowData = cachedWorkflow;
            } else {
                const workflowRes = await getWorkflowById(workflowId);
                if (!workflowRes) {
                    throw new Error(noPersonaInsideSuperiorPersonaError);
                }
                this.workflowData = workflowRes;
                console.log("workflow data", this.workflowData);
                await setRedisData({
                    key: `workflow:${workflowId}`,
                    value: workflowRes,
                    expiryInSeconds: 60 * 60 * 24, //  days
                });
            }
            return this.workflowData;
        }

        return this.workflowData;
    }

    // input guardrail
    async inputGuardrail() {
        if (!this.isAdmin) {
            try {
                const exploitationCheck = await checkUserExploitationModule(
                    this.userId,
                    this.sessionId,
                );
                console.log(exploitationCheck, "is here");
                if (exploitationCheck.isUserExploited) {
                    // error
                    this.errorEvent(errorMsg + "Can't Access Knowledge Database ", false);
                    this.socket.exploitationFlag(true, exploitationCheck.isChatSessionExploiting);
                    this.socket.emitFinish();
                    return;
                } else if (exploitationCheck.isChatSessionExploiting || false) {
                    // error
                    this.errorEvent(errorMsg + "We Have Detected Exploitation From This Chat Session ,You Can't Use This Chat Session And Create New Chat Session !", false);
                    this.socket.exploitationFlag(false, true);
                    this.socket.emitFinish();
                    return;
                }
                this.socket.emitLoadingStatus("Verifying knowledge access authority");
                const isExploiting = await inputGuardrail(this.prompt, this.longerProcessedChatHistory, this.conversationId);
                console.log(isExploiting, "is exploiting or not");
                if (isExploiting) {
                    this.errorEvent(errorMsg + "Your Input is not valid,Maybe exploitation and abuse detected, If system detects this many time then it can block your chat session and ARX platform access !!", false);

                    this.socket.emitFinish();
                    await exploitationLoggingModule(
                        this.prompt,
                        "INPUT",
                        this.userId,
                        this.sessionId,
                        "None",
                        "Input Guardrail Detected Exploitation or Abuse"
                    );
                    return true; // Return true to indicate exploitation detected
                }
                return false;
            } catch (error) {
                this.errorEvent(errorMsg + "Input Guardrail Error : " + error, false);
                return true
            }
        }
        else {
            return false; // If the user is an admin, skip the input guardrail check
        }
    }

    async personalProfileDataFn() {
        const socket = this.socket;
        const userId = this.userId;
        let redisPersonalProfileKey = `userPersonalProfile:${this.userId}`;
        const isProfileCompleted = getIsUserPersonalProfileComplete(userId);

        const cachedPersonalProfile = await getRedisData(redisPersonalProfileKey);

        // check and set personal profile
        if (cachedPersonalProfile) {
            socket.emitLoadingStatus("Analyzing Your Persona");
            this.isUserPersonalProfileCompletedFlag = true;
            this.personalProfileData = cachedPersonalProfile;
        } else if (isProfileCompleted) {
            this.isUserPersonalProfileCompletedFlag = true;
            this.personalProfileData = await getUserPersonalProfileDb(userId);
            const profilePara = generateFullProfileParagraph(this.personalProfileData);

            await setRedisData({
                key: redisPersonalProfileKey,
                value: profilePara,
                expiryInSeconds: 60 * 60 * 24 * 7,
            });
        }
    }


    async getUserSessionContext() {
        try {
            const sessionData = await getChatSessionData(this.sessionId);
            if (sessionData) {
                this.sessionData = sessionData;
                console.log("session data", this.sessionData);
                if (this.sessionData && this.sessionData?.options && this.sessionData?.options?.osintNamespaces) {
                    this.osintNamespaces = this.sessionData.options.osintNamespaces;
                    console.log("osint namespaces---", this.osintNamespaces);
                }
                console.log(`[context] Session data found for sessionId: ${this.sessionId}`);
                console.dir(sessionData, { depth: null });
            }
        } catch (error) {
            console.error(`[context] Error fetching session data for sessionId: ${this.sessionId}`, error);
            this.errorEvent(errorMsg + "Can't Access Session Data : " + error, false);
            this.sessionData = null; // Set to null if there's an error
        }
    }

    async intentFinder() {
        try {
            const intentAgentMessages = [
                new SystemMessage(` you are intent detection agent which will take several categories and user prompt and based on that detect the intent of the user in form of confidence score. where 0 means very low confidence and 1 means very high confidence. if any conditions and category dont match then just return empty array. []`),
                new SystemMessage(`${intentDetectionCategory.map((item) => item.category).join("\n")}`),
                ...(
                    intentDetectionCategory.map((intent) => new SystemMessage(`Intent Category: ${intent.category}\nPrompt: ${intent.prompt}`))
                ),
                new SystemMessage(`only select 'prediction or 'financials' when query is related to any fiancial data or stock market prediction, otherwise return empty array [] since those 2 modules 'prediction and financials are only made to handle money and financials related task. not for any general query. only pick when you have specific stock or specific crypto input`),
                new HumanMessage(`Human conversations : ${this.processedChatHistory}  < where last conversations are most recent onces and highly confidence`),
                new HumanMessage(`User Prompt: ${this.prompt}`),
            ]
            const intentAgent = openaiLLm(GPT4_1)
            const intentAgentWithStructuredResponse = intentAgent.withStructuredOutput(intentDetectionSchema)
            const intentAgentInvoke = await intentAgentWithStructuredResponse.invoke(intentAgentMessages)
            // Log cost for GPT-4.1
            const inputText = intentAgentMessages.map(msg => msg.content).join('\n');
            const outputText = JSON.stringify(intentAgentInvoke);
            await logCost(this.conversationId, "Step 4 - Intent Detection", "GPT-4.1", inputText, outputText);

            console.log("intentAgentInvoke", intentAgentInvoke);
            console.log(`[intent] Human conversations : ${this.processedChatHistory}  < where last conversations are most recent onces and highly confidence`)

            const intents = intentAgentInvoke.intents || [];

            if (intents.length !== 0) {
                for (const intent of intents) {
                    switch (intent.intent) {
                        case "financials":
                            try {
                                this.socket.emitLoadingStatus(`Running Optimizations Using QASF`)
                                const qasf = new framework({
                                    prompt: intentAgentInvoke.completeIntent,
                                    stockName: intentAgentInvoke.ticket,
                                    type: intentAgentInvoke.type,
                                    sessionId: this.sessionId
                                });
                                await qasf.init();
                                console.log(qasf.finalSummary, "got it in context");
                                if (!qasf.finalSummary || qasf.finalSummary === "null" || qasf.finalSummary === "") return;
                                this.intermFrameworks = this.intermFrameworks + `Quantum Asset Segmentation Framework Result : ${qasf.finalSummary} `;
                                console.log(`[added] 1 added to ${this.intermFrameworks} `);
                                this.socket.emitLoadingStatus(`Optimizations Using QASF Completed !`);
                            } catch (error) {
                                console.log("error in intent financials", error.message);
                            }
                            break;
                        case "prediction":
                            try {
                                this.socket.emitLoadingStatus(`Running Optimizations Using Omni Resilience Framework`);

                                const instance = new polygonIO({
                                    stockName: intentAgentInvoke.ticket,
                                    type: intentAgentInvoke.type,
                                    userPrompt: intentAgentInvoke.completeIntent
                                });

                                await instance.init({ minimal: true });
                                const resilienceData = await instance.omniresilienceData();
                                if (!resilienceData || resilienceData === "null" || resilienceData === "") return;
                                this.intermFrameworks = this.intermFrameworks + `here is omni resilience framework output
this is highly valuable insights for user so directly show this tags (not in code block directly as plain text) 
so frontnend handles that 
${resilienceData}
must make sure that you have responded same exact tag group
exact this , not in starting ,but in semi starting of the response so there will be small title then this tag block and then other ongoing response . it must come on top side of response .
you dont just have to show that , you also have to use this content to structure your answer because this is valuable data to tune your response.
dont try to repeat this, since user already see that, rather try to add your reasoning and intelligence on this data, so user get more value from this.
testing feed back : the constant wrong behaviour was seen that you are not reliabaly providing that block rather given this kind of output: "omni resilience framework output", or "null" etc. this must be avoided and you must provide the omni resilience framework output in this tag block. nothing more or less
- make sure that this is not directly searched data , even though this is the good rich data , you must with 100% obeyment search the internet for realtime data. dont rely on this,
 dont try to give information without internet search.
`;
                                this.socket.emitLoadingStatus(`Optimizations Using Omni Resilience Framework Completed !`);
                            } catch (error) {
                                console.error(`[intent finder] : error`, error.message);
                            }
                            break;
                    }
                }
            }
            else {
                console.warn("No intents detected, returning empty array.");
                return [];
            }
        } catch (error) {
            console.error("Error in intentFinder:", error);
            throw new Error("Intent detection failed: " + (error.message || "Unknown error"));
        }
    }
    async verbosityFinder() {
        try {
            if (this.intentModel?.includes("documentation")) {
                console.log("user already requested documentations.");
                return;
            }

            const chatMemory = this.processedChatHistory || "no chat memory , continue without chat memory";
            const prompt = this.prompt || "no user prompt, continue without user prompt";
            const llm = openaiLLm(GPT4_1);

            // STEP 1: Decision Finder (checks if verbosity is required)
            const verboseDecisionFinderWithStructuredResponse = llm.withStructuredOutput(isVerboseSection);
            const verboseDecisionFinder = await verboseDecisionFinderWithStructuredResponse.invoke([
                new SystemMessage(`
You are given the chat memory and the user’s latest prompt.

Your task: Decide if the user’s request requires a verbose (long, expanded, multi-section) response.

Mark as **true** if:
- The user explicitly asks for detailed, comprehensive, or in-depth output.
- The user implicitly requires more than ~1000 tokens to answer (e.g., long lists, multi-step reasoning, structured reports).
- The user asks for truncated / summarized / shortened answers that could be **expanded** (e.g., ellipses "...", "give me short version", "just bullets", "list quickly").
- The user asks for tasks that naturally require chunking or expansion (hundreds of items, lengthy guides, multi-part analysis).

Mark as **false** if:
- The request is casual, short, or answerable in under 1000 tokens.
- The user explicitly requests brevity and you should *not* override (e.g., “just 2 lines” or “only one sentence”).

⚠️ Rule: If you are unsure, choose **true** (better to expand than under-deliver).
Return only:
true | false
      `),
                new HumanMessage(`Chat Memory : ${chatMemory}`),
                new HumanMessage(`User Prompt : ${prompt}`),
            ]);

            console.log(verboseDecisionFinder.verbosityRequirement, "is the verbose intent for the user.!");
            this.isVerbosity = verboseDecisionFinder.verbosityRequirement;

            // STEP 2: If verbose required → Generate Blueprint Sections
            if (verboseDecisionFinder.verbosityRequirement) {
                const verboseSectionFinder = llm.withStructuredOutput(verboseSection);
                const verboseResponse = await verboseSectionFinder.invoke([
                    new SystemMessage(`
You are given chat memory and a user prompt.  
Your job is to expand the user’s intent into a **blueprint of response sections**.

Guidelines:
1. Break the response into coherent sections of ~1200 tokens each (last section can be shorter).  
2. Ensure sections are **tailored to the prompt**, not generic placeholders like "intro, body, conclusion".  
3. If user wanted brevity / truncation (e.g. "...", "just list"), expand it intelligently into **full coverage**.  
   - Example: If asked for "list of 400 reasons", expand as ["reasons 1-50", "reasons 51-100", ...].  
4. Maintain logical flow between sections so the combined answer reads as one unified response.  
5. Glue the sections with awareness of context, not independent fragments.

Output:  
An array of section instructions that other agents can follow to generate the full verbose response.
        `),
                    new SystemMessage(`only suggest text based sections no images or visualizations etc.`),
                    new HumanMessage(`Chat Memory : ${chatMemory}`),
                    new HumanMessage(`User Prompt : ${prompt}`),
                ]);

                console.log("verboseResponse", verboseResponse.verboseSection);
                this.verboseSection = verboseResponse.verboseSection;
            }

        } catch (error) {
            console.error("Error in verbosityFinder:", error);
            throw new Error("Verbosity detection failed: " + (error.message || "Unknown error"));
        }
    }


    async errorEvent(error, isBreakage = false) {
        this.socket.emit("error", {
            message: Object.hasOwn(error, "message") ? error.message : (typeof error === "string" ? error : "Unknown error"),
            isBreakage: isBreakage,
        })
    }
}
