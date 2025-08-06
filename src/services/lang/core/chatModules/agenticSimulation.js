// ====================
// SWARM RUNNER FUNCTION

import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { noSuperiorPersonaError, agentGenerationError, noPersonaInsideSuperiorPersonaError } from "../../../../content/error.js";
import { getAllPersonas } from "../../../../db/services/getAllPersonas.js";
import { getAllSuperiorPersona } from "../../../../db/services/getAllSuperiorPersona.js";
import { superiorPersonaSchema, swarmSelectorSchema } from "../../../../Schema.js";
import { agentCapabilityUnderstanding, createAgentPrompt, executorAgentsSystemPrompt, knowledgeDataPrefix, restrictedAccessOfSystem, selectorAndCreatorAgentSystemPrompt } from "../../chat/SYSTEM_PROMPT.js";
import { GPT4_1 } from "../../llmModels.js";
import { openaiLLm } from "../../llms.js";
import groupByExecutionThread from "../../../../libs/utils.js";
import { outputCompiler } from "../../../../libs/fun.js";
import { StoreEachAgentRes } from "../../../../db/services/agenticSimulation/StoreEachAgentRes.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";


// ====================
export async function swarmRunner(ctx, state) {

    const isAdmin = ctx.isAdmin;
    const prompt = ctx.prompt;
    const processedChatHistory = ctx.processedChatHistory;
    const socket = ctx.socket;
    const workflowId = ctx.workflowId || -1;
    const workflowData = ctx.workflowData || {};
    const swarmIds =
        ctx?.modeConfig?.simulationIds && ctx.modeConfig?.simulationIds?.length > 0 && ctx?.modeConfig?.simulationIds || [];
    const knowledge = ctx?.workflowData || "";
    const tools = ctx.initializeAllTools();
    const isAutoSwarm = ctx.modeConfig.isAutoSimulation || false; // Define missing variable
    const sessionId = ctx.sessionId; // Define missing variable
    const nameAndIds = []
    console.log("Starting Simulation", ctx)
    // Create a logging function for tracking agent progress
    const logAgentProgress = (agentName, status, details = {}) => {
        console.log(`Agent: ${agentName} - Status: ${status}`, details);
        socket.emitLoadingStatus(`Agent ${agentName} : ${status} `);
    };

    try {
        socket.emitLoadingStatus("Waking Agents");

        let finalResponseContext = ``;
        let refinedSuperiorPersona = [];

        // Validate configuration first
        if (!prompt) {
            throw new Error("Missing prompt in context");
        }
        console.clear()
        console.log(isAutoSwarm &&
            (workflowId == null || workflowId == -1 || workflowData.personaList?.length === 0), "asdjo1093i2u4091328709odjlksas")
        if (
            isAutoSwarm &&
            (workflowId == null || workflowId == -1 || workflowData.personaList?.length === 0)
        ) {
            // Creating agents automatically
            try {
                socket.emitLoadingStatus("Creating Agents");
                const superiorPersonaCreatorLLm = openaiLLm(GPT4_1);
                const superiorPersonaCreatorStructureOp = superiorPersonaCreatorLLm.withStructuredOutput(superiorPersonaSchema);
                const rawResponse = await superiorPersonaCreatorStructureOp.invoke([
                    new SystemMessage(createAgentPrompt + processedChatHistory + (!isAdmin && restrictedAccessOfSystem)),
                    new HumanMessage(`here are your inputs :user query : ${prompt}|properly define the quantity of the persona based on the depth and complexity of the user's query|minimum is 20 persona and maximum is 150 persona.`),
                ], {
                    signal: ctx.controller?.signal,
                    timeout: 4 * 60 * 1000, // 4 minutes
                })
                const superiorPersonaCreator = rawResponse;

                // Validate response
                console.log(superiorPersonaCreator, "asdkjlaje093jwdkvvrvrf")
                if (!superiorPersonaCreator?.personas || !Array.isArray(superiorPersonaCreator.personas) || superiorPersonaCreator.personas.length === 0) {
                    throw new Error(agentGenerationError || "Failed to generate agents");
                }

                // Map and extract relevant data
                refinedSuperiorPersona = superiorPersonaCreator.personas.map((i) => ({
                    name: i.name || "Unnamed Agent",
                    description: i.description || "",
                    id: i.id || Math.floor(Math.random() * 1000000),
                }));

                // Validate we have enough agents
                if (refinedSuperiorPersona.length < 1) {
                    throw new Error("Not enough agents were created for a meaningful simulation");
                }
            } catch (error) {
                console.error("Error in agent creation:", error);
                socket.emit("error", {
                    message: error.message || agentGenerationError || "Error occurred while creating agents",
                    isBreakage: true,
                });
                return { swarmResponse: "Error occurred while getting swarm data" };
            }
        } else if (
            workflowId != null &&
            workflowId != -1 &&
            workflowData.personaList.length > 0
        ) {
            console.log("workflow ID");
            socket.emitLoadingStatus("Using Agents From Your Workflow");

            refinedSuperiorPersona = workflowData.personaList;
        } else if (swarmIds && swarmIds.length > 0) {
            socket.emitLoadingStatus("Using Agents From Your Superior Persona");

            // 0. get all superior persona
            const supIds = await getAllSuperiorPersona(swarmIds);
            if (!supIds) {
                socket.emit("error", {
                    message: noSuperiorPersonaError,
                    isBreakage: true,
                });
                return { swarmResponse: "Error occurred while getting swarm data" };
            }
            // 1. Get all personas
            const superiorPersona = await getAllPersonas(
                supIds.map((item) => item.route)
            );
            if (
                !superiorPersona ||
                superiorPersona.error ||
                superiorPersona.length === 0
            ) {
                socket.emit("error", {
                    message: noPersonaInsideSuperiorPersonaError,
                    isBreakage: true,
                });
                return { swarmResponse: "Error occurred while getting swarm data" };
            }

            console.log("superiorPersona", superiorPersona);

            // 2. Refine persona data
            refinedSuperiorPersona = superiorPersona.map((i) => ({
                name: i.name,
                description: i.description + i.task,
                id: i.id,
            }));
        }

        console.log("refinedSuperiorPersona", refinedSuperiorPersona);
        socket.emitLoadingStatus("Agents Created ! Now Creating Agent Interaction Plan");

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
                    content: `${!isAdmin && restrictedAccessOfSystem}
Input:
1. End goal(prompt): ${prompt}
2. Agents: ${JSON.stringify(refinedSuperiorPersona)}
3. ${knowledgeDataPrefix}: ${JSON.stringify(knowledge) || ""}`,
                },
            ], {
                signal: ctx.controller?.signal,
                timeout: 4 * 60 * 1000, // 4 minutes
            })

            // Validate the response
            if (!swarmSelectorInvoke?.agents || !Array.isArray(swarmSelectorInvoke.agents)) {
                throw new Error("Invalid agent interaction plan");
            }
        } catch (error) {
            console.error("Error in agent interaction planning:", error);
            socket.emit("error", {
                message: error.message || "Failed to create agent interaction plan",
                isBreakage: true,
            });
            return { swarmResponse: "Error occurred while planning agent interactions" };
        }

        const remappedData = swarmSelectorInvoke.agents.map((i) => {
            return {
                name: refinedSuperiorPersona.find((r) => r?.id == i?.id)?.name || "Unknown Agent",
                ...i,
            };
        });
        const data = groupByExecutionThread(remappedData);
        console.log("data", data);

        let responseData = [];
        // Add a counter for thread progress
        const totalThreads = data.length;
        let completedThreads = 0;

        // Create multiple threads for each agent
        for (let threadIndex = 0; threadIndex < data.length; threadIndex++) {
            const thread = data[threadIndex];
            console.log(thread, `thread ${threadIndex + 1}/${totalThreads}`);

            // emit with all names
            socket.emitLoadingStatus(`Agents ${thread.items.map((i) => i.name)
                .join(", ")} are working on their sub-goals (${threadIndex + 1}/${totalThreads})`);

            // Set a concurrency limit to avoid resource exhaustion
            const CONCURRENCY_LIMIT = 5;
            const results = [];

            // Process agents in batches to manage concurrency
            for (let i = 0; i < thread.items.length; i += CONCURRENCY_LIMIT) {

                const batch = thread.items.slice(i, i + CONCURRENCY_LIMIT);
                const batchPromises = batch.map(async (agent) => {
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
                                        `,
                                },
                                {
                                    role: "user",
                                    content: `${!isAdmin && restrictedAccessOfSystem}
Here are your input variables:
1. Sub-goal: <SubGoal>${agent.goal}</SubGoal>
2. Agent that are Working With you: <Agents>${JSON.stringify(collectedInputs.map((item) => item?.response || " ") || "")}</Agents>
Description of this persona: ${refinedSuperiorPersona.find((r) => r?.id == agent?.id)?.description || ""}
if there is file Data tool present then you must have to use that
-never repeat any prompts and retains given in question or system prompt just directly jump to execution of the sub goal
-you have to properly use that file data tool to get the data from file and then use that data in your response.
- also use other tools and if you have query about knowledge base given to you. make sure not to use deep research tool ,never use deep research tool.`,
                                },
                            ],
                        }, {
                            signal: ctx.controller?.signal,
                            timeout: 60 * 1000, // 4 minutes
                        })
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

                        // Save agent response
                        const data = {
                            personaId: agent.id,
                            goal: agent.goal,
                            output: compiled,
                            conversationId: -1,
                            sessionId: sessionId,
                        };

                        // Store result and emit progress
                        const storeRes = await StoreEachAgentRes(data, sessionId);
                        console.log("storeRes", storeRes);
                        await socket.emitSwarmId(storeRes);

                        // Update final response context
                        const personaData = getPersonaDataById(
                            refinedSuperiorPersona,
                            agent.id
                        );
                        nameAndIds.push({
                            title: personaData?.name || "Not Available",
                            id: agent.id
                        })

                        finalResponseContext += `---
Agent Name: ${personaData?.name || "Not Available"}
Agent Description: ${personaData?.description || "Not Available"}
Agent Goal: ${agent.goal || "Not Available"}
Agent's Team Up: ${refinedSuperiorPersona.filter((item) => agent.inputAgent.includes(item.id)).map((item) => item.name).join(", ") || "Not Available"}
Agent Response: ${res[0] || "Not Available"}
---`;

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
                });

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
            socket.emitLoadingStatus(`Interactions ${completedThreads}/${totalThreads} completed`);
        }

        function getPersonaDataById(personaArr, id) {
            return personaArr.find((i) => i.id == id);
        }

        // Final check for overall success
        const errorCount = responseData.filter(r => r.hasError).length;
        const totalAgents = responseData.length;
        const successRate = ((totalAgents - errorCount) / totalAgents) * 100;

        console.log(`Swarm completed with ${successRate.toFixed(1)}% success rate (${errorCount} errors out of ${totalAgents} agents)`);
        ctx.strSimulationContent = finalResponseContext;
        ctx.simulationResp = responseData;
        ctx.swarmCitations = nameAndIds.map((item, index) => ({
            citation: `[${index}]`,
            agentName: item.title,
        }));
        console.log(ctx.strSimulationContent, "<response", ctx.simulationResp, "<arr of simulation")

        return {
            swarmResponses: responseData,
            finalResponseContextAn: finalResponseContext,
            stats: {
                totalAgents,
                errorCount,
                successRate: successRate.toFixed(1) + "%"
            }
        };
    } catch (error) {
        console.error("Error in swarmRunner:", error);
        socket.emit("error", {
            message: `Critical error occurred during processing: ${error.message}`,
            isBreakage: true
        });
        return {
            swarmResponses: [],
            error: error.message
        };
    }
}