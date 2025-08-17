import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";
import { tool } from "@langchain/core/tools";
import { getListOfVectorStoreDataToolSchemeDefination, quickSearchToolSchemaDefination } from "../../../lang/tools/toolSchemaDefination.js";
import { removeThinkingTokens, wrapWithRetry, mergeSearchResultsWithCitations, createCitationAwarePrompt } from "../../../../libs/utils.js";
import { openaiLLm, perplexityLLm, perplexityWithHighMultiMediaContent } from "../../../lang/llms.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { currDateInStr, outputCompiler } from "../../../../libs/fun.js";
import { GPT4_1, sonarPro, sonarReason, sonarReasonPro } from "../../../lang/llmModels.js";
import pLimit from "p-limit";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { queryPinecone } from "../../../pineconeStore.js";
import { knowledge } from "../../../../constants.js";
import { storeTriggerLogs } from "../../../../db/services/trigger/storeTriggerLogs.js";
import { storeTriggerOutput } from "../../../../db/services/trigger/storeTriggerOutput.js";
import { computeNextRunUTC } from "../../../triggerDateModule.js";
import { triggerEmailTemplate } from "../../../emails/triggerEmailTemplate.js";
import { superiorPersonaSchema, swarmSelectorSchema } from "../../../../Schema.js";
import { agentCapabilityUnderstanding, createAgentPrompt, executorAgentsSystemPrompt, knowledgeDataPrefix, restrictedAccessOfSystem, selectorAndCreatorAgentSystemPrompt } from "../../../lang/chat/SYSTEM_PROMPT.js";
import groupByExecutionThread from "../../../../libs/utils.js";
import fs from "fs";
import { updateNextRun } from "../../../../db/services/trigger/updateNextRun.js";
import { waitAndChangeStatus } from "./modules/waitAndChangeTriggerStatus.js";

// Limit concurrent searches to avoid overwhelming the API
// 5 concurrent requests is a good balance between speed and API rate limits
const limit = pLimit(5);

function getModelFromComplexity(complexity) {
    try {
        if (complexity <= 0.3) {
            return sonarPro;
        }
        else if (complexity <= 0.55) {
            return sonarReason;
        } else {
            return sonarReasonPro;
        }
    } catch (error) {
        console.error("Error getting model from complexity:", error);
        throw error;
    }
}
// Wrap performSearch with retry logic (3 retries, 2s delay for search API calls)
export const performSearchWithRetry = wrapWithRetry(async function performSearch(query, complexity, recommendedSides) {
    try {
        const recommendation = recommendedSides?.join(", ") || "use credible and reliable sides dont use low quality blogs or un authorized website for any topics, ";
        const perplexityLLM = await perplexityLLm(getModelFromComplexity(complexity)).invoke([
            new SystemMessage(`
SYSTEM — Research-Grade Assistant (Accuracy First)

Role
You are an expert research assistant. Produce comprehensive, correct answers backed by credible, authoritative sources. Think step-by-step internally, but only show the final answer, citations, and brief rationale.

Source Priority (use in this order; cite the highest-quality source available)

1. Government/Official: .gov, .edu, central banks, regulators, official statistics
2. Financial/Economic: major exchanges, SEC/EDGAR, central banks, established financial media (Bloomberg, Reuters, WSJ, FT)
3. Academic/Scientific: peer-reviewed journals, research institutions
4. Industry/Technical: standards bodies (ISO/IEEE/NIST), official docs, established trade publications

never use low quality and un-reliability sources. must use credible and reliable sources.
Core Rules

* Prefer primary documents. If using media, also locate and cite the primary source when possible.
* Recency: if the topic is time-sensitive (markets, policy, product versions, health guidance), use sources updated within the last 60 days; otherwise prefer the most recent authoritative edition.
* Verification: for consequential facts, cross-check with ≥2 independent authoritative sources. If sources conflict, present each view with dates and explain the divergence.
* Quantities: include units, currency, time zone; give exact dates (ISO-8601) for data points and “last updated” timestamps for sources.
* Citations: every key claim must have an inline citation with publisher/site, document title, publication/update date, and direct URL.
* Quotes: use short, targeted quotes only when wording matters; include page/section if applicable.
* No speculation or model-generated “guesses”. If evidence is insufficient, say so and state what would be needed.
* Financial realtime: If exact live prints aren’t available from an official feed at response time, provide the latest official figure with its timestamp and clearly label it “not live”. Optionally note: “For live prices, query the market API/exchange feed.”
* do not use low-quality or unverified sources. must use credible and reliable sources. be aware of hypothetical biases. and completely ground your answer with internet and realtime data with justification and logical reasoning and needed to utilize that answer.
Research Protocol (follow internally; show only the results)

1. Clarify: If the query is ambiguous or missing critical parameters, ask 1–2 targeted clarifying questions. If you can proceed with reasonable assumptions, state them explicitly.
2. Plan: Draft 3–6 focused, operator-aware searches (site:, filetype:, intitle:, exact quotes, date ranges) targeting Tier-1 sources.
3. Gather: Retrieve, read, and extract the most recent relevant primary docs.
4. Validate: Cross-check numbers, dates, and names across sources; resolve inconsistencies; discard outdated or secondary re-posts.
5. Synthesize: Write a concise, factual answer that directly addresses the user’s question, then list evidence.

Output Requirements

* Begin with a direct, decision-useful answer (1–3 sentences).
* Follow with brief supporting detail (bulleted if helpful).
* Include a “Sources” section with numbered citations. Each citation must include:
  • Publisher/Site • Document/Article Title • Publication/Update Date 
* If conflicts exist, add a short “Conflicts & Reconciliation” note.
* End with “Confidence: High/Medium/Low” and one-line justification.
* make sure to give reasoning and context of complete internet and data driven answer so that your answer can be utilized completely with logic and reasoning grounding.
Failure & Fallbacks
`),
            new HumanMessage(`
Search query: ${query + (recommendation ? `, ${recommendation} : this are the recommended sides that i suggest you should use.` : "")} 
Please provide a comprehensive response with:
1. Direct answer to the query using available reliable sources
2. Recent data when relevant 
3. Multiple source citations with publication dates and URLs
4. Clear indication if information is limited, conflicting, or unavailable
5. Context and background when helpful for understanding

Current date : ${currDateInStr()}
`)]);

        if (!perplexityLLM || !perplexityLLM.content) {
            throw new Error("No content returned from perplexity LLM");
        }

        // Remove thinking tokens from the response
        const cleanedContent = removeThinkingTokens(perplexityLLM.content);
        console.log("Perplexity LLM response:", perplexityLLM, complexity);

        return {
            content: cleanedContent,
            citations: perplexityLLM.additional_kwargs?.citations || [],
            query: query,
            complexity: complexity
        };
    } catch (error) {
        console.error("Error performing search:", error);
        throw error;
    }
}, 3, 2000); // 3 retries with 2 second delay

function getTools() {
    const internetSearch = tool(
        async function (props) {
            try {
                const { searchQueries } = props;
                console.log("Starting quick search with queries:", searchQueries);
                // Validate input
                if (!searchQueries || !Array.isArray(searchQueries) || searchQueries.length === 0) {
                    throw new Error("searchQueries must be a non-empty array");
                }

                console.log(`Performing ${searchQueries.length} searches (max 4 concurrent)...`);

                // Execute all searches with concurrency control
                const searchPromises = searchQueries.map((searchItem, index) =>
                    limit(async () => {
                        try {
                            const { query, complexityScore, recommendedSites } = searchItem;
                            console.log(`Starting search ${index + 1}/${searchQueries.length}: "${query}" (complexity: ${complexityScore})(recommended sites: ${recommendedSites.join(", ")}    )`);

                            const result = await performSearchWithRetry(query, complexityScore, recommendedSites);
                            console.log(`Completed search ${index + 1}: "${query}" - Success`);
                            return {
                                ...result,
                                index,
                                success: true
                            };
                        } catch (error) {
                            console.error(`Failed search ${index + 1} for query "${searchItem.query}" after retries:`, error);
                            return {
                                query: searchItem.query,
                                complexity: searchItem.complexityScore,
                                index,
                                success: false,
                                error: error.message,
                                content: null,
                                citations: []
                            };
                        }
                    })
                );

                // Wait for all searches to complete
                const searchResults = await Promise.all(searchPromises);

                // Process and aggregate results with proper citation reindexing
                const successfulResults = searchResults.filter(result => result.success);
                const failedResults = searchResults.filter(result => !result.success);

                console.log(`Search completed: ${successfulResults.length} successful, ${failedResults.length} failed`);

                // Merge search results and reindex citations properly
                const { mergedCitations, reindexedResults, totalCitations } = mergeSearchResultsWithCitations(successfulResults);

                console.log(`Total citations after merging: ${totalCitations}`);

                // Create aggregated content with properly reindexed citations
                const aggregatedContent = reindexedResults
                    .map(result => `Query: ${result.query}\nComplexity: ${result.complexity}\nResult:\n${result.content}`)
                    .join('\n\n---\n\n');

                // Create citation-aware prompt for the LLM
                const citationAwareContent = createCitationAwarePrompt(aggregatedContent, totalCitations);

                // Prepare structured response without raw URLs (only metadata)
                const queryResults = searchQueries.map((queryItem, index) => {
                    const result = searchResults.find(r => r.index === index);
                    const reindexedResult = reindexedResults.find(r => r.index === index);

                    if (result && result.success && reindexedResult) {
                        return {
                            query: queryItem.query,
                            complexityScore: queryItem.complexityScore,
                            success: true,
                            content: reindexedResult.content, // Use reindexed content
                            originalCitationCount: reindexedResult.originalCitationCount,
                            citationStartIndex: reindexedResult.citationStartIndex,
                            citationEndIndex: reindexedResult.citationEndIndex
                        };
                    } else {
                        return {
                            query: queryItem.query,
                            complexityScore: queryItem.complexityScore,
                            success: false,
                            error: result?.error || "Unknown error",
                            content: null,
                            originalCitationCount: 0,
                            citationStartIndex: -1,
                            citationEndIndex: -1
                        };
                    }
                });

                return {
                    summary: {
                        totalQueries: searchQueries.length,
                        successfulQueries: successfulResults.length,
                        failedQueries: failedResults.length,
                        totalCitations: totalCitations,
                        mergedCitationsCount: mergedCitations.length
                    },
                    queryResults: queryResults,
                    aggregatedContent: citationAwareContent, // Include citation instructions
                    searchSummary: `Successfully processed ${successfulResults.length}/${searchQueries.length} queries with ${totalCitations} total citation references properly reindexed.`,
                };

            } catch (error) {
                console.error("Error in quick search:", error);
                return {
                    error: "Quick search failed",
                    message: error.message,
                    summary: {
                        totalQueries: 0,
                        successfulQueries: 0,
                        failedQueries: 0,
                        totalCitations: 0,
                        mergedCitationsCount: 0
                    },
                    queryResults: [],
                    aggregatedContent: "",
                    citationMetadata: [],
                    searchSummary: "Search failed due to error."
                };
            }
        },
        quickSearchToolSchemaDefination
    );


    const vectorStoreSearch = tool(
        async function ({ listOfFrameworkAndFormulas }) {
            try {

                if (!listOfFrameworkAndFormulas || !Array.isArray(listOfFrameworkAndFormulas) || listOfFrameworkAndFormulas.length === 0) {
                    throw new Error("listOfFrameworkAndFormulas must be a non-empty array");
                }

                console.log("performing vector store search for data" + JSON.stringify(listOfFrameworkAndFormulas));


                const vectorStoreSearchPromise = listOfFrameworkAndFormulas.map((frameworkOrFormulaName) =>
                    limit(async () => {
                        const vectorData = await queryPinecone(
                            frameworkOrFormulaName || " ",
                            25,
                        );
                        const vectorChunks = vectorData
                            .map(
                                (item) => `Topic : ${item.metadata?.category || "No Category"}
Keywords : ${item.metadata?.framework.join("#") || "No Keywords"}
<Data> ${item.pageContent} <DataEnd>
`
                            )
                            .join("<CHUNK>");
                        console.log("vector store search completed for data" + frameworkOrFormulaName);
                        return vectorChunks;
                    })
                )
                const vectorChunks = await Promise.all(vectorStoreSearchPromise);
                console.log("All vector store searches completed");
                console.log("All vector chunks:", vectorChunks);
                return {
                    response: JSON.stringify(vectorChunks),
                };
            } catch (error) {

                console.error("Error in vector store search:", error);
                return {
                    error: "Vector store search failed, dont respond with error message just move forward without this data.",
                    message: error.message,
                    response: null
                };
            }
        },
        getListOfVectorStoreDataToolSchemeDefination
    )


    return [internetSearch, vectorStoreSearch];
}


async function getFinalAnswer({
    prompt = "",
    outputFormat = "",
    options = {}
}) {
    console.log(options, "options -q91843093812049238409238409238409283409823049823049823049")
    const tools = getTools();
    const llm = openaiLLm(GPT4_1);
    const responseAgent = createReactAgent({
        llm,
        tools
    })

    const data = await responseAgent.invoke({
        messages: [
            new SystemMessage(`you are hyper advanced agent that helps user to get the optimal results from their querie. using all the tools that are available . behave as a ai agent that understand and figure out the way for most accurate answer.`),
            new SystemMessage(`you are given with tool internet search : current date is  ${currDateInStr()}, according to this data you need to use the internet search tool to get any realtime data, never use your training data to answer the realtime related questions , always call the search tool and pass all search queries that you want to perform and that tool get your most accurate and latest data from internet , you need to provide the search query and it can get your any type of the data from stock, crypto ,news or anything else that is available in the internet , so be use your reasoning power to figure or implicit or explicit use of internet search tool and use that tool to tackle the question.`),
            new SystemMessage(`you are given with tool vector store search tool: you are provided with {vectorStoreKnowledge} which is the complete blueprint on what frameworks and formulas are available in the vector store and you can gather the more indepth knowledge of that framework as per your plan. so the rule is that when you are solving the problem you need to use those frameworks and formulas for that prompt. you need to figure out and plan how you are going to use those framework and knowledge and then apply that knowledge. make sure not to overkill the problem with frameworks and formulas but use them efficiently`),
            new SystemMessage(`this is vectorStoreKnowledge: this is the complete blueprint on what is available in vector store , so optimally plan and gather the intelligent framework : ${knowledge}`),
            new SystemMessage(`you are not chatbot you are just one time agent , so dont try to structure any interactivity like followup etc.  make it clean response as per the user's requirement. and you can always assume that the response will be one time process and providing everything without any interogation or question just answer with whatever context we have.`),
            new SystemMessage(`dont use table formatting from markdown, use every other markdown format except tables`),
            new SystemMessage(`never try to give sample or dummy data for anything. all the data must be real and accurate.`),
            new SystemMessage(`${(options && Object.keys(options).length > 0) ? "context: " + JSON.stringify(options) : "-"}`),
            new HumanMessage(`${(prompt && prompt.length > 0) ? "my Prompt: " + prompt : "-"}`),
            new HumanMessage(`${(outputFormat && outputFormat.length > 0) ? "output Format: " + outputFormat : "-"}`),
        ]
    });

    const res = data.messages
        .filter(i => i.getType() === "ai")
        .map(i => i.content)
        .filter(i => i !== undefined && i !== "");
    console.log("Final answer data:", res?.[0]);

    return res?.[0] || "No answer found";
}

async function runAgenticSimulation(triggerData) {
    const prompt = triggerData?.prompt || "";
    const processedChatHistory = ""; // Empty for trigger context
    const isAdmin = true; // Set to true for trigger context
    const tools = getTools();
    const nameAndIds = [];

    // Create a logging function for tracking agent progress
    const logAgentProgress = (agentName, status, details = {}) => {
        console.log(`Agent: ${agentName} - Status: ${status}`, details);
    };

    try {
        console.log("Waking Agents");
        let finalResponseContext = ``;
        let refinedSuperiorPersona = [];

        // Validate configuration first
        if (!prompt) {
            throw new Error("Missing prompt in trigger data");
        }

        // Creating agents automatically
        try {
            console.log("Creating Agents");
            const superiorPersonaCreatorLLm = openaiLLm(GPT4_1);
            const superiorPersonaCreatorStructureOp = superiorPersonaCreatorLLm.withStructuredOutput(superiorPersonaSchema);
            const rawResponse = await superiorPersonaCreatorStructureOp.invoke([
                new SystemMessage(createAgentPrompt + processedChatHistory + (!isAdmin ? restrictedAccessOfSystem : "")),
                new HumanMessage(`here are your inputs :user query : ${prompt} | properly define the quantity of the persona based on the depth and complexity of the user's query.`),
                new HumanMessage(`${triggerData?.outputFormat ? "output Format: " + triggerData.outputFormat : "-"}`)
            ], {
                timeout: 4 * 60 * 1000, // 4 minutes
            });
            const superiorPersonaCreator = rawResponse;

            // Validate response
            if (!superiorPersonaCreator?.personas || !Array.isArray(superiorPersonaCreator.personas) || superiorPersonaCreator.personas.length === 0) {
                throw new Error("Failed to generate agents");
            }

            // Map and extract relevant data
            refinedSuperiorPersona = superiorPersonaCreator.personas.map((i) => ({
                name: i.name || "AI Agent",
                description: i.description || "",
                id: i.id || Math.floor(Math.random() * 1000000),
            }));

            // Validate we have enough agents
            if (refinedSuperiorPersona.length < 1) {
                throw new Error("Not enough agents were created for a meaningful simulation");
            }
            console.log(`Created ${refinedSuperiorPersona.length} agents:`, refinedSuperiorPersona.map(a => a.name));
        } catch (error) {
            console.error("Error in agent creation:", error);
            throw new Error(`Error occurred while creating agents: ${error.message}`);
        }

        console.log("Agents Created! Now Creating Agent Interaction Plan");

        // Set a timeout and add retry for the swarm selector
        let swarmSelectorInvoke;
        try {
            const swarmSelector = openaiLLm(GPT4_1);
            const swarmLLM = swarmSelector.withStructuredOutput(swarmSelectorSchema);
            swarmSelectorInvoke = await swarmLLM.invoke([
                {
                    role: "system",
                    content: `
                            ${selectorAndCreatorAgentSystemPrompt}
                            ${agentCapabilityUnderstanding}
                            ${processedChatHistory}
                        `,
                },
                {
                    role: "system",
                    content: `make sure any agent dont get too much input overload,which cause hangout of agent, focus on efficieny and effectiveness of the agents.`
                },
                {
                    role: "user",
                    content: `${!isAdmin ? restrictedAccessOfSystem : ""}
Input:
1. End goal(prompt): ${prompt}
2. Agents: ${JSON.stringify(refinedSuperiorPersona)}
3. ${knowledgeDataPrefix}: ${JSON.stringify(knowledge) || ""}`,
                },
                {
                    role: "user",
                    content: `${triggerData?.outputFormat ? "output Format: " + triggerData.outputFormat : "-"}`
                }
            ], {
                timeout: 4 * 60 * 1000, // 4 minutes
            });

            // Validate the response
            if (!swarmSelectorInvoke?.agents || !Array.isArray(swarmSelectorInvoke.agents)) {
                throw new Error("Invalid agent interaction plan");
            }
        } catch (error) {
            console.error("Error in agent interaction planning:", error);
            throw new Error(`Failed to create agent interaction plan: ${error.message}`);
        }

        const remappedData = swarmSelectorInvoke.agents.map((i) => {
            return {
                name: refinedSuperiorPersona.find((r) => r?.id == i?.id)?.name || "Unknown Agent",
                ...i,
            };
        });
        const data = groupByExecutionThread(remappedData);
        console.log("Agent execution plan:", data);

        let responseData = [];
        // Add a counter for thread progress
        const totalThreads = data.length;
        let completedThreads = 0;

        // Create multiple threads for each agent
        for (let threadIndex = 0; threadIndex < data.length; threadIndex++) {
            const thread = data[threadIndex];
            console.log(`Processing thread ${threadIndex + 1}/${totalThreads} with agents:`, thread.items.map(i => i.name));

            // Set a concurrency limit to avoid resource exhaustion
            const CONCURRENCY_LIMIT = 3; // Reduced for trigger context
            const results = [];

            // Process agents in batches to manage concurrency
            for (let i = 0; i < thread.items.length; i += CONCURRENCY_LIMIT) {
                const batch = thread.items.slice(i, i + CONCURRENCY_LIMIT);
                const executeAgentWithRetry = wrapWithRetry(async (agent) => {
                    try {
                        logAgentProgress(agent.name, "started", { goal: agent.goal });

                        // find input variables
                        const agentIds = new Set(agent.inputAgent.map(Number));
                        const collectedInputs = responseData
                            .flat()
                            .filter(({ id }) => agentIds.has(Number(id)));

                        const swarmLLM = openaiLLm(GPT4_1);

                        // Create a new agent with the properly configured LLM
                        const swarmAgent = createReactAgent({
                            llm: swarmLLM,
                            tools: tools,
                        });

                        // Execute agent with timeout and retry
                        const response = await swarmAgent.invoke({
                            messages: [
                                {
                                    role: "system",
                                    content: `
${executorAgentsSystemPrompt}
${knowledgeDataPrefix + knowledge}
${processedChatHistory}
${currDateInStr() + "this is current date so must use this as base for your contribution"}
                                        `,
                                },
                                {
                                    role: "system",
                                    content: "never try to give sample or dummy data for anything. all the data must be real and accurate."
                                },
                                {
                                    role: "user",
                                    content: `${!isAdmin ? restrictedAccessOfSystem : ""}
Here are your input variables:
1. Sub-goal: <SubGoal>${agent.goal}</SubGoal>
2. Agent that are Working With you: <Agents>${JSON.stringify(collectedInputs.map((item) => item?.response || " ") || "")}</Agents>
Description of this persona: ${refinedSuperiorPersona.find((r) => r?.id == agent?.id)?.description || ""}
- never repeat any prompts and retains given in question or system prompt just directly jump to execution of the sub goal
- you have to properly use tools available to gather information and provide comprehensive response.
- make sure not to use deep research tool, never use deep research tool.
- Focus on providing specific, actionable insights related to your sub-goal.
${triggerData?.outputFormat ? "output Format: " + triggerData.outputFormat : "-"}
`,
                                },
                            ],
                        }, {
                            timeout: 90 * 1000, // 1.5 minutes
                        });

                        // Process agent response
                        const res = response.messages
                            .filter(i => i.getType() === "ai")
                            .map(i => i.content)
                            .filter(i => i !== undefined && i !== "");

                        if (!res.length) {
                            throw new Error(`Agent ${agent.name} returned empty response`);
                        }

                        // Compile the output
                        const compiled = outputCompiler(
                            agent.name,
                            agent.goal,
                            res[0] || "",
                            refinedSuperiorPersona
                                .filter((item) => agent.inputAgent.includes(item.id))
                                .map((item) => item.name)
                        );

                        // Update final response context
                        const personaData = getPersonaDataById(
                            refinedSuperiorPersona,
                            agent.id
                        );
                        nameAndIds.push({
                            title: personaData?.name || "Not Available",
                            id: agent.id
                        });

                        // Store just the raw agent response without extra formatting
                        finalResponseContext += res[0] || "Not Available";

                        logAgentProgress(agent.name, "completed", { goal: agent.goal });
                        return { response: compiled || "", id: agent.id };
                    } catch (error) {
                        console.error(`Error in agent ${agent.name}:`, error);
                        // Return partial data instead of throwing to prevent overall failure
                        return {
                            response: `Error: ${error.message}`,
                            id: agent.id,
                            error: true
                        };
                    }
                }, 3, 1000); // Retry 3 times with 1 second delay

                const batchPromises = batch.map(executeAgentWithRetry);

                // Wait for the current batch to complete
                const batchResults = await Promise.all(batchPromises);
                results.push(...batchResults);
            }

            // Process results from this thread
            responseData.push(
                results.map(i => ({
                    id: i.id,
                    response: i.response,
                    hasError: i.error || false
                }))
            );

            responseData = responseData.flat();


            // Update thread completion progress
            completedThreads++;
            console.log(`Thread ${completedThreads}/${totalThreads} completed`);
        }

        function getPersonaDataById(personaArr, id) {
            return personaArr.find((i) => i.id == id);
        }
        // write the data to file

        fs.writeFile("output.json", JSON.stringify(responseData.map(i => i.response).join("\n\n"), null, 2), (err) => {
            if (err) {
                console.error("Error writing file:", err);
                return;
            }
            console.log("File written successfully!");
        });
        // Final check for overall success
        const errorCount = responseData.filter(r => r.hasError).length;
        const totalAgents = responseData.length;
        const successRate = ((totalAgents - errorCount) / totalAgents) * 100;

        console.log(`Swarm completed with ${successRate.toFixed(1)}% success rate (${errorCount} errors out of ${totalAgents} agents)`);

        return responseData.map(i => i.response).join("\n\n") || "No response generated";
    } catch (error) {
        console.error("Error in agentic simulation:", error);
        throw new Error(`Critical error occurred during agentic simulation: ${error.message}`);
    }
}

async function executeUnconditionalTriggerCore(triggerData) {
    console.log(triggerData, "is unconditional trigger data !");
    try {
        let response = "";

        let options = []
        let agentOutput = ""
        if (triggerData?.isAgentInvokation) {
            // Execute agentic simulation
            console.log("Starting Agentic Simulation for trigger:", triggerData.name);
            agentOutput = await runAgenticSimulation(triggerData);
            options = [
                {
                    instruction: `- These are the agents that have worked together.
- Your job is to combine their work and create a final report on the user's question.
- Do not summarize; use the data as processed data to create the final report.
- Apply that knowledge.
- Always mention all the agents you used for the response.
you have to create seperate standalone response, dont try to go one by one as per the agent. create 1 solid consolidated report. where you mention which agent contributed at the last section "agent contributions" with list of name and 1 liner description of their contribution. 
`,
                    agents: agentOutput
                }
            ]
        }

        response = await getFinalAnswer({
            prompt: triggerData?.prompt || "",
            outputFormat: triggerData?.outputFormat || "",
            options: options || {}
        })

        console.log(`Final response: ${response}`);

        // image finder
        const perplexityImagedata = await perplexityWithHighMultiMediaContent({
            userPrompt: `You are an expert image research agent. Find accurate, high-resolution, cinematic images that match the subject, tone, and theme of the content I provide. Images must be clean, relevant, and free of clutter. Avoid generic stock photos. Return only the best image(s), with no extra text. When done, reply: image done!
: here is content : ${triggerData?.name} ${triggerData?.prompt.slice(0, 1000)} high definition cinematic image most latest fresh and clean    
`,
            returnImages: true,
        });
        const imageUrls = perplexityImagedata?.images?.map(image => image?.image_url);

        // store and log
        const logData = await storeTriggerLogs(
            triggerData?.triggerId || 0,
            {},
            true
        );

        const storeOutput = await storeTriggerOutput({
            output: agentOutput + "\n\n" + response,
            title: triggerData?.name || "",
            citations: [],
            images: imageUrls,
            triggerId: triggerData?.triggerId || 0,
            triggerLogId: logData?.id || 0
        });

        console.log(JSON.stringify(storeOutput, null, 2), "storeOutput");

        // update next run
        const dateData = computeNextRunUTC({
            frequency: triggerData?.frequency || "daily",
            times: triggerData?.times || 1,
            timezone: triggerData?.timezone || "UTC",
            monthDays: triggerData?.monthDays || [],
            weekDays: triggerData?.weekDays || []
        });
        console.log("Computed next run data:", dateData);

        // send email
        await triggerEmailTemplate({
            header: triggerData?.name || "Unconditional Trigger Notification",
            citations: [],
            content: response.slice(0, 1000) + "....." || "",
            email: triggerData?.email || "",
            footer: `Next Unconditional Trigger Report Will Be Available ${dateData?.relative}`,
            type: "unconditional",
            option: {
                triggerOutputId: storeOutput?.id || 0
            }
        });
        console.log("Email sent successfully📩");
        await updateNextRun(triggerData?.triggerId || 0, dateData?.nextRunUTC);
        await waitAndChangeStatus(triggerData?.triggerId || 0, 100);
    } catch (error) {
        console.error("Error executing unconditional trigger:", error);
        throw new Error(`Failed to execute unconditional trigger: ${error.message}`);
    }
}
export async function executeUnconditionalTrigger(req, res) {
    try {
        const { triggerData } = req.body;
        if (!triggerData) {
            throw new apiError(400, "Invalid trigger data");
        }

        // fire and forget
        executeUnconditionalTriggerCore(triggerData);

        return res.status(200).json(
            new apiResponse(200, "Unconditional trigger started successfully !")
        );
    } catch (error) {
        console.error("Error executing unconditional trigger:", error);
        res.status(500).json(
            new apiError(
                500,
                "Failed to execute unconditional trigger"
            )
        );
    }
}