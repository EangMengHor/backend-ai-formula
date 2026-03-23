import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { tool } from "@langchain/core/tools";
import { getListOfVectorStoreDataToolSchemeDefination, quickSearchToolSchemaDefination } from "../../services/lang/tools/toolSchemaDefination.js";
import { removeThinkingTokens, wrapWithRetry, mergeSearchResultsWithCitations, createCitationAwarePrompt } from "../../utils/utils.js";
import { openaiLLm, perplexityLLm, perplexityWithHighMultiMediaContent } from "../../services/lang/llms.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { currDateInStr, outputCompiler } from "../../utils/fun.js";
import { GPT4_1, sonarPro, sonarReason, sonarReasonPro } from "../../services/lang/llmModels.js";
import pLimit from "p-limit";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { queryPinecone } from "../../services/pineconeStore.js";
import { knowledge } from "../../config/constants.js";
import { storeTriggerLogs } from "../../db/services/trigger/storeTriggerLogs.js";
import { storeTriggerOutput } from "../../db/services/trigger/storeTriggerOutput.js";
import { computeNextRunUTC } from "../../services/triggerDateModule.js";
import { triggerEmailTemplate } from "../../services/emails/triggerEmailTemplate.js";
import { generateDocToolSchema, superiorPersonaSchema, swarmSelectorSchema } from "../../config/Schema.js";
import { agentCapabilityUnderstanding, createAgentPrompt, executorAgentsSystemPrompt, knowledgeDataPrefix, restrictedAccessOfSystem, selectorAndCreatorAgentSystemPrompt } from "../../services/lang/chat/SYSTEM_PROMPT.js";
import groupByExecutionThread from "../../utils/utils.js";
import fs from "fs";
import { updateNextRun } from "../../db/services/trigger/updateNextRun.js";
import { waitAndChangeStatus } from "./modules/waitAndChangeTriggerStatus.js";
import { performSearchWithRetry } from "../../services/lang/tools/quickSearchTool.js";
import { DocumentGenerator } from "../../services/docGenModule/doc.js";

// Limit concurrent searches to avoid overwhelming the API
// 5 concurrent requests is a good balance between speed and API rate limits
const limit = pLimit(5);


function getTools() {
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
    const internetSearch = tool(
        async function (props) {
            try {
                const { query } = props; // Changed from searchQueries to query to match new schema
                console.log("Starting quick search with queries:", query);

                // Validate input - now expecting simple array of strings
                if (!query || !Array.isArray(query) || query.length === 0) {
                    throw new Error("query must be a non-empty array of strings");
                }

                // Execute search with Tavily directly
                const searchResult = await performSearchWithRetry(query);

                console.log(`Search completed: ${searchResult.results.length} results, ${searchResult.citations.length} citations, ${searchResult.images.length} images`);

                // Handle images from Tavily (keep images untouched as requested)
                if (searchResult.images.length > 0) {
                    console.log("Search returned images:", searchResult.images.length);
                    // Images are available in searchResult.images but keeping them untouched as per requirement
                }

                // Create aggregated content from search results
                const aggregatedContent = searchResult.results
                    .map((result, index) => `Query ${index + 1}: ${result.query}\nAnswer:\n${result.answer}`)
                    .join('\n\n---\n\n');

                return {
                    summary: {
                        totalQueries: query.length,
                        successfulQueries: searchResult.results.length,
                        totalCitations: searchResult.citations.length,
                    },
                    aggregatedContent: aggregatedContent,
                    searchSummary: `Successfully processed ${query.length} queries with ${searchResult.citations.length} citations and ${searchResult.images.length} images.`
                };
            } catch (error) {
                console.error("Error in quickSearchTool:", error);
                ctx.socket.emit("error", {
                    message: "An error occurred during the quick search",
                    isBreakage: true,
                });
                return {
                    error: "Quick search failed",
                    message: error.message,
                    summary: {
                        totalQueries: 0,
                        successfulQueries: 0,
                        totalCitations: 0,
                    },
                    queryResults: [],
                    aggregatedContent: "",
                    citations: [],
                    searchSummary: "Search failed due to error." + error.message
                };
            }
        },
        quickSearchToolSchemaDefination
    );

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
            new SystemMessage(`${restrictedAccessOfSystem || "-"}`),
            new SystemMessage(`this is vectorStoreKnowledge: this is the complete blueprint on what is available in vector store , so optimally plan and gather the intelligent framework : ${knowledge}`),
            new SystemMessage(`you are not chatbot you are just one time agent , so dont try to structure any interactivity like followup etc.  make it clean response as per the user's requirement. and you can always assume that the response will be one time process and providing everything without any interogation or question just answer with whatever context we have.`),
            new SystemMessage(`dont use table formatting from markdown, use every other markdown format except tables`),
            new SystemMessage(`never try to give sample or dummy data for anything. all the data must be real and accurate.`),
            new SystemMessage(`${(options && Object.keys(options).length > 0) ? "context: " + JSON.stringify(options) : "-"}`),
            new HumanMessage(`${(prompt && prompt.length > 0) ? "my Prompt: " + prompt : "-"}`),
            new HumanMessage(`${(outputFormat && outputFormat.length > 0) ? "output Format: " + outputFormat : "-"}`),
            new HumanMessage(`${(options && Array.isArray(options) && options.find(i => i.type === "document")) ? "previous agent have generated document , if user's final intent is to have document then just summurize this context otherwise respond based on final intent. " + JSON.stringify(options) : "-"}`)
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
                new SystemMessage(`dont try to brevity the agent creation instruction and create complete set of the agents as user need. dont show any cut off on creating agent  `),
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
                    role: "system",
                    content: `dont try to brevity the agent creation instruction and create complete set of the agents as user need. dont show any cut off on creating agent. at the same time the order, grouping and interaction must make sense.`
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
                                    role: "system",
                                    content: `${restrictedAccessOfSystem || ""}`
                                },
                                {
                                    role: "user",
                                    content: `
Here are your input variables:
                                1. Sub - goal: <SubGoal>${agent.goal}</SubGoal>
2. Agent that are Working With you: <Agents>${JSON.stringify(collectedInputs.map((item) => item?.response || " ") || "")}</Agents>
Description of this persona: ${refinedSuperiorPersona.find((r) => r?.id == agent?.id)?.description || ""}
                                - never repeat any prompts and retains given in question or system prompt just directly jump to execution of the sub goal
                                - you have to properly use tools available to gather information and provide comprehensive response.
- make sure not to use deep research tool, never use deep research tool.
- Focus on providing specific, actionable insights related to your sub - goal.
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
                        console.error(`Error in agent ${agent.name}: `, error);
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
            console.log(`Thread ${completedThreads} / ${totalThreads} completed`);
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

        console.log(`Swarm completed with ${successRate.toFixed(1)} % success rate(${errorCount} errors out of ${totalAgents} agents)`);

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
        let agentOutput = "";

        //         {
        //   id: 25,
        //   type: 'unconditional',
        //   name: 'BTC Trading Signal Validation and Compliance Check',
        //   createdAt: '2025-08-21T08:18:57.149383+00:00',
        //   outputformat: ' IMPORTANT: \r\n' +
        //     ' make sure to only return the following json structure , if you are agent with agent goal then you are not applied for this rule, you can generate anything 
        //     '}\r\n',
        //   prompt: 'BTC Institutional Gold Standard Signal Prompt (Sharpe³ Enhanced, ARCS-Perfected) \r\n' +
        //     ' \r\n' +

        //     '\r\n' +
        //     '  "risk_overla'... 1495 more characters,
        //   userId: '53a57dca-83d9-4395-b041-d5ce480da73c',
        //   priority: 0,
        //   isAgentInvokation: true,
        //   nextRun: '2025-08-28T07:31:51+00:00',
        //   isProcessing: false,
        //   email: 'nikunjsheth402@gmail.com',
        //   isDocGen: true,
        //   docGenPrompt: 'create document on that.',
        //   triggerId: 54,
        //   frequency: 'daily',
        //   times: [
        //     '02:00:00', '04:00:00',
        //     '06:00:00', '08:00:00',
        //     '10:00:00', '12:00:00',
        //     '14:00:00', '16:00:00',
        //     '18:00:00', '20:00:00'
        //   ],
        //   weekDays: [],
        //   monthDays: [],
        //   timezone: 'Asia/Calcutta',
        //   lastRun: null
        // }
        if (triggerData?.isDocGen) {

            const llm = openaiLLm(GPT4_1);
            const llmWithDocStructure = llm.withStructuredOutput(generateDocToolSchema, {
                strict: true
            });

            const docGenData = await llmWithDocStructure.invoke([
                new SystemMessage(`i am going to give you some user prompt and you need to provide the structured response for document generation`),
                new HumanMessage(`Prompt :${triggerData?.prompt || ""}`),
                new HumanMessage(`output format : ${triggerData?.outputFormat || ""}`),
            ])

            const doc = new DocumentGenerator()
            const documentInvoke = await doc.generate({
                pages: docGenData.pages || 1,
                completeGoal: docGenData.completeGoal || "",
                coverPage: docGenData.coverPage || {
                    isCreativeCoverPage: false
                }
            })
            console.log("Document generation complete:", documentInvoke);
            options = [
                {
                    type: "document",
                    url: documentInvoke.url || "",
                    sections: JSON.stringify(documentInvoke.sections) || []
                }
            ]
        }
        else if (triggerData?.isAgentInvokation) {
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
you have to create seperate standalone response, dont try to go one by one as per the agent.create 1 solid consolidated report.where you mention which agent contributed at the last section "agent contributions" with list of name and 1 liner description of their contribution. 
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

        console.log(`Final response: ${response} `);

        // image finder
        const perplexityImagedata = await perplexityWithHighMultiMediaContent({
            userPrompt: `You are an expert image research agent.Find accurate, high - resolution, cinematic images that match the subject, tone, and theme of the content I provide.Images must be clean, relevant, and free of clutter.Avoid generic stock photos.Return only the best image(s), with no extra text.When done, reply: image done!
: here is content: ${triggerData?.name} ${triggerData?.prompt.slice(0, 1000)} high definition cinematic image most latest fresh and clean    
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
            content: response || "",
            email: triggerData?.email || "",
            footer: `Next Unconditional Trigger Report Will Be Available ${dateData?.relative} `,
            type: "unconditional",
            option: {
                triggerOutputId: storeOutput?.id || 0,
                documentInvoke: options.find(i => i?.type === "document")?.url || {}
            }
        });
        console.log("Email sent successfully📩");
        await updateNextRun(triggerData?.triggerId || 0, dateData?.nextRunUTC);
        await waitAndChangeStatus(triggerData?.triggerId || 0, 100);
    } catch (error) {
        console.error("Error executing unconditional trigger:", error);
        throw new Error(`Failed to execute unconditional trigger: ${error.message} `);
    }
}

const executeUnconditionalTriggerCoreWithRetry = wrapWithRetry(async (triggerData) => {
    try {
        await executeUnconditionalTriggerCore(triggerData);
    } catch (error) {
        console.error("Error executing unconditional trigger in retry wrapper:", error);
        await waitAndChangeStatus(triggerData?.triggerId || 0, 100);
        throw error; // Re-throw to allow retry logic
    }
});

export async function executeUnconditionalTrigger(req, res) {
    try {
        const { triggerData } = req.body;
        if (!triggerData) {
            throw new apiError(400, "Invalid trigger data");
        }

        executeUnconditionalTriggerCoreWithRetry(triggerData).catch((error) => {
            console.error("Unhandled error in fire-and-forget trigger:", error);
        });

        return res.status(200).json(
            new apiResponse(200, "Unconditional trigger started successfully!")
        );
    } catch (error) {
        console.error("Error executing unconditional trigger:", error);
        return res.status(500).json(
            new apiError(500, "Failed to execute unconditional trigger")
        );
    }
}