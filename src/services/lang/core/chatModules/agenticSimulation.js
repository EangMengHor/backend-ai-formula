import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { noSuperiorPersonaError, agentGenerationError, noPersonaInsideSuperiorPersonaError } from "../../../../content/error.js";
import { getAllPersonas } from "../../../../db/services/getAllPersonas.js";
import { getAllSuperiorPersona } from "../../../../db/services/getAllSuperiorPersona.js";
import { eachSuperiorPersonaSchema, superiorPersonaSchema, swarmSelectorSchema } from "../../../../config/Schema.js";
import { agentCapabilityUnderstanding, createAgentPrompt, executorAgentsSystemPrompt, knowledgeDataPrefix, restrictedAccessOfSystem, selectorAndCreatorAgentSystemPrompt } from "../../chat/SYSTEM_PROMPT.js";
import { GPT4_1 } from "../../llmModels.js";
import { openaiLLm } from "../../llms.js";
import groupByExecutionThread, { wrapWithRetry } from "../../../../utils/utils.js";
import { outputCompiler } from "../../../../utils/fun.js";
import { StoreEachAgentRes } from "../../../../db/services/agenticSimulation/StoreEachAgentRes.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { logCost, calculateGPT41Cost } from "../costLogger.js";
import z from "zod";
export async function swarmRunner(ctx, mode = "normal", _) {
    const isAdmin = ctx.isAdmin;
    const prompt =
        mode === "helios_exe"
            ? `Plan : ${ctx.HELIOS_Execution_Plan} \n\n User's Query : ${ctx.prompt}`
            : mode === "helios_audit"
                ? `Audit Plan : ${ctx.HELIOS_Audit_Plan} \n\n You Need to audit this : ${ctx.HELIOS_Exe_agent_Response} \n\n User's Query : ${ctx.prompt}`
                : ctx.prompt;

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

    // if agent module is used in helios then emit some event 
    if (mode == "helios_exe") {
        socket?.emit("helios_exe_simulation_start", {
            start: true
        });
    }
    else if (mode == "helios_audit") {
        socket?.emit("helios_audit_simulation_start", {
            start: true
        })
    }

    try {
        socket.emitLoadingStatus("Waking Agents");
        let finalResponseContext = ``;
        let refinedSuperiorPersona = [];
        // Validate configuration first
        if (!prompt) {
            throw new Error("Missing prompt in context");
        }

        console.log("Using persistant agent data for swarm", ctx);
        if (ctx?.persistantAgent && ctx.persistantAgent?.length > 0 ) {
            socket.emitLoadingStatus("Using Selected Agents");

            if (eachSuperiorPersonaSchema.safeParse(ctx.persistantAgent)?.success || false) {
                refinedSuperiorPersona = ctx.persistantAgent;
            }
            else {
                throw new Error("Persistant Agent Data is not valid as per schema");
            }
        }
        else if (
            ctx?.modeConfig?.mode == "helios" || (
                isAutoSwarm &&
                (workflowId == null || workflowId == -1 || workflowData.personaList?.length === 0)
            )
        ) {
            // Creating agents automatically
            try {
                socket.emitLoadingStatus("Creating Agents");
                const superiorPersonaCreatorLLm = openaiLLm(GPT4_1);
                const superiorPersonaCreatorStructureOp = superiorPersonaCreatorLLm.withStructuredOutput(superiorPersonaSchema);
                const rawResponse = await superiorPersonaCreatorStructureOp.invoke([
                    new SystemMessage(createAgentPrompt + processedChatHistory + (!isAdmin && restrictedAccessOfSystem)),
                    new HumanMessage(ctx?.intentModel && ctx?.intentModel?.includes("mtr") ? `you need to generate the agent properly , user has already uploaded 1040 document files and agents can ready and derive the conclusion to that file. you can allocate task like "read the get file data tool and ...." so agent read 1040 document and provide conclusion ` : `-`),
                    new HumanMessage(`here are your inputs :user query : ${prompt}|properly define the quantity of the persona based on the depth and complexity of the user's query|minimum is 20 persona and maximum is 25 persona. follow user's requirement for less then 20 but maximum it must be 25 agents`),
                ], {
                    signal: ctx.controller?.signal,
                    timeout: 4 * 60 * 1000, // 4 minutes
                })
                const superiorPersonaCreator = rawResponse;

                // Log cost for GPT-4.1
                const inputText = [createAgentPrompt + processedChatHistory + (!isAdmin && restrictedAccessOfSystem), ctx?.intentModel && ctx?.intentModel?.includes("mtr") ? `you need to generate the agent properly , user has already uploaded 1040 document files and agents can ready and derive the conclusion to that file. you can allocate task like "read the get file data tool and ...." so agent read 1040 document and provide conclusion ` : `-`, `here are your inputs :user query : ${prompt}|properly define the quantity of the persona based on the depth and complexity of the user's query|minimum is 20 persona and maximum is 25 persona. follow user's requirement for less then 20 but maximum it must be 25 agents`].join('\n');
                const outputText = JSON.stringify(superiorPersonaCreator);
                await logCost(ctx.conversationId, "Step 7 - Agent Roster Creation", "GPT-4.1", inputText, outputText);

                // Validate response
                if (!superiorPersonaCreator?.personas || !Array.isArray(superiorPersonaCreator.personas) || superiorPersonaCreator.personas.length === 0) {
                    throw new Error(agentGenerationError || "Failed to generate agents");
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
1. Agents: ${JSON.stringify(refinedSuperiorPersona)}
2. ${knowledgeDataPrefix}: ${JSON.stringify(knowledge) || ""}`,
                },
                {
                    role: "user",
                    content: `Task : ${prompt}`
                }
            ], {
                signal: ctx.controller?.signal,
                timeout: 4 * 60 * 1000, // 4 minutes
            })

            // Validate the response
            if (!swarmSelectorInvoke?.agents || !Array.isArray(swarmSelectorInvoke.agents)) {
                throw new Error("Invalid agent interaction plan");
            }

            // Log cost for GPT-4.1
            const inputText = `
                            ${selectorAndCreatorAgentSystemPrompt}
                            ${agentCapabilityUnderstanding}
                            ${processedChatHistory}
                        ` + `make sure any agent dont get too much input overload,which cause hangout of agent, focus on efficieny and effectiveness of the agents.` + `${!isAdmin && restrictedAccessOfSystem}
Input:
1. Agents: ${JSON.stringify(refinedSuperiorPersona)}
2. ${knowledgeDataPrefix}: ${JSON.stringify(knowledge) || ""}` + `Task : ${prompt}`;
            const outputText = JSON.stringify(swarmSelectorInvoke);
            await logCost(ctx.conversationId, "Step 8 - Interaction Plan Design", "GPT-4.1", inputText, outputText);
        } catch (error) {
            console.error("Error in agent interaction planning:", error);
            socket.emit("error", {
                message: error.message || "Failed to create agent interaction plan",
                isBreakage: true,
            });
            return { swarmResponse: "Error occurred while planning agent interactions" };
        }
        console.log("swarmSelectorInvoke", swarmSelectorInvoke);
        console.log(refinedSuperiorPersona, " < refinedSuperiorPersona")
        const remappedData = swarmSelectorInvoke.agents.map((i) => {
            return {
                name: refinedSuperiorPersona.find((r) => r?.id == i?.id)?.name || "Agent" + String(i?.id || "-"),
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
                                        `,
                                },
                                {
                                    role: "system",
                                    content: `${ctx?.intentModel && ctx?.intentModel?.includes("mtr") ? `you are provided with 1040 files with other files in "get_file_data" tool ,so use that tool as needed. only use search tool and file read tool ,dont use any other tool.` : "-"}`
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
                            timeout: 90 * 1000, // 1.5 minutes
                        })
                        // Process agent response
                        const res = response.messages
                            .filter(i => i.getType() === "ai")
                            .map(i => i.content)
                            .filter(i => i !== undefined && i !== "");

                        if (!res.length) {
                            throw new Error(`Agent ${agent.name} returned empty response`);
                        }

                        // Log cost for GPT-4.1 per agent
                        const inputText = `
${executorAgentsSystemPrompt}
${knowledgeDataPrefix + knowledge}
${processedChatHistory}
                                        ` + `${ctx?.intentModel && ctx?.intentModel?.includes("mtr") ? `you are provided with 1040 files with other files in "get_file_data" tool ,so use that tool as needed.` : "-"}` + `${!isAdmin && restrictedAccessOfSystem}
Here are your input variables:
1. Sub-goal: <SubGoal>${agent.goal}</SubGoal>
2. Agent that are Working With you: <Agents>${JSON.stringify(collectedInputs.map((item) => item?.response || " ") || "")}</Agents>
Description of this persona: ${refinedSuperiorPersona.find((r) => r?.id == agent?.id)?.description || ""}
if there is file Data tool present then you must have to use that
-never repeat any prompts and retains given in question or system prompt just directly jump to execution of the sub goal
-you have to properly use that file data tool to get the data from file and then use that data in your response.
- also use other tools and if you have query about knowledge base given to you. make sure not to use deep research tool ,never use deep research tool.`;
                        const outputText = res[0] || "";
                        await logCost(ctx.conversationId, `Step 9 - Agent Execution (${agent.name})`, "GPT-4.1", inputText, outputText);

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
        if (mode == "normal") {
            ctx.strSimulationContent = finalResponseContext;
        }
        else if (mode == "helios_exe") {
            ctx.HELIOS_Exe_agent_Response = `
                <analysisAgent>
                ${responseData.map(agn => agn.response).join("\n\n")}
                </analysisAgent>
            `;
            ctx.HELIOS_finalAnswer += `
                <analysisAgent>
                ${responseData.map(agn => agn.response).join("\n\n")}
                </analysisAgent>
            `;
        }
        else {
            ctx.HELIOS_Aud_agent_Response = `
                <auditAgent>
                ${responseData.map(agn => agn.response).join("\n\n")}
                </auditAgent>
            `;
            ctx.HELIOS_finalAnswer += `
                <auditAgent>
                ${responseData.map(agn => agn.response).join("\n\n")}
                </auditAgent>
            `;
        }
        ctx.simulationResp = responseData;
        ctx.swarmCitations = nameAndIds.map((item, index) => ({
            citation: `[${index}]`,
            agentName: item.title,
        }));
        console.log(ctx.strSimulationContent, "< response", ctx.simulationResp, "< arr of simulation")
        console.log(ctx)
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

// Mock ctx for testing
// const heliosMock = {
//     "prompt": "Generate evidence-based, legally compliant expert witness briefs for court proceedings,synthesizing case data, forensic reports, and policy context. generate 2 agents ",
//     "processedChatHistory": "=",
//     "isAdmin": true,
//     "HELIOS_Metadata": {
//         "domain": "legal forensics",
//         "compliance_flags": [
//             "gdpr",
//             "hipaa",
//             "ccpa"
//         ],
//         "internetSearchMetadata": {
//             "isInternetSearchNeeded": true,
//             "searchQueries": [
//                 "expert witness brief guidelines for court",
//                 "evidence-based forensic report synthesis",
//                 "legal compliance in expert witness testimony",
//                 "policy context in forensic analysis"
//             ]
//         },
//         "ragIntelligence": "synthesizing case data forensic reports policy for expert briefs",
//         "complexity": 0.8
//     },
//     "citations": [
//         {
//             "title": "Expert Testimony [Rule 702] - NC PRO",
//             "url": "https://ncpro.sog.unc.edu/manual/706-2",
//             "content": "#### Rule 702(a): Qualifications\n\nAn expert witness is one who is qualified by knowledge, skill, experience, training, or education and whose scientific, technical, or other specialized knowledge will assist the fact-finder to understand the evidence or determine a fact in issue. G.S. 8C-702(a).\n\nFor more information about the qualifications that are required in order for a witness to be tendered as an expert under Rule 702(a), see the related Expert Testimony entry on Basic Guidelines. [...] | (a)  If scientific, technical or other specialized knowledge will assist the trier of fact to understand the evidence or to determine a fact in issue, a witness qualified as an expert by knowledge, skill, experience, training, or education, may testify thereto in the form of an opinion, or otherwise, if all of the following apply:  (1)  The testimony is based upon sufficient facts or data.  (2)  The testimony is the product of reliable principles and methods.  (3)  The witness has applied the [...] (a)  If scientific, technical or other specialized knowledge will assist the trier of fact to understand the evidence or to determine a fact in issue, a witness qualified as an expert by knowledge, skill, experience, training, or education, may testify thereto in the form of an opinion, or otherwise, if all of the following apply:\n\n(1)  The testimony is based upon sufficient facts or data.\n\n(2)  The testimony is the product of reliable principles and methods.",
//             "score": 0.61112726,
//             "favicon": null
//         },
//         {
//             "title": "Drafting Expert Witness Reports: Pitfalls and Best Practices",
//             "url": "https://www.expertinstitute.com/resources/insights/drafting-expert-witness-reports-pitfalls-best-practices/",
//             "content": "Experts and attorneys should also be acutely aware of deadlines and the required details. In one instance, an expert was barred from testifying entirely after the plaintiff provided the expert’s name and resume on the deadline set by the Court, to be followed later with a one-page “preliminary report”. The Court barred the expert from testifying because “the plaintiff was just way late in naming an expert” and “the expert witness’ report is pretty much a brief of legal conclusions in the case, [...] Other criminal cases have held that “merely identifying the general topics about which the expert will testify is insufficient; rather, the summary must reveal the expert’s actual opinions.” And “providing the government with a list of sources from which the experts drew their opinions” but “not specify[ing] which sources the expert used to reach the different opinions identified” is insufficient. Experts must take special care in drafting their reports in criminal cases. Although the [...] (i) a complete statement of all opinions the witness will express and the basis and reasons for them\n (ii) the facts or data considered by the witness in forming them\n (iii) any exhibits that will be used to summarize or support them\n (iv) the witness’s qualifications, including a list of all publications authored in the previous 10 years\n (v) a list of all other cases in which, during the previous 4 years, the witness testified as an expert at trial or by deposition",
//             "score": 0.60133666,
//             "favicon": "https://res.cloudinary.com/theexpertinstitute-com/image/upload/v1691179021/cdn/favicon.ico"
//         },
//         {
//             "title": "Challenges And Opportunities In Presenting Expert Witnesses In Court",
//             "url": "https://coloradodivorcelawgroup.com/challenges-and-opportunities-in-presenting-expert-witnesses-in-court-comprehensive-guide/",
//             "content": "The first step is to disclose the expert witness within 63 days of the final hearing – along with all other witnesses. Spouses must provide additional details",
//             "score": 0.5622973,
//             "favicon": "https://coloradodivorcelawgroup.com/wp-content/uploads/2021/04/favicon.png"
//         },
//         {
//             "title": "How to Qualify a Witness as an Expert in Court",
//             "url": "https://www.naegeliusa.com/blog/how-to-qualify-a-witness-as-an-expert-in-court",
//             "content": "Rule 702 of the Federal Rules of Evidence states that a witness who is qualified by “knowledge, skill, experience, training, or education” may offer an opinion if:\n\n1. The expert witness testimony will help the judge or jury understand the evidence or determine a fact in issue;\n\n2. The testimony is based on sufficient facts or data;\n\n3. The testimony is the product of reliable principles and methods, and\n\n4. The witness has reliably applied the principles and methods to the facts of the case. [...] 3. The conclusions are based on verifiable data, not subjective opinion\n\n4. They are not presenting biased, speculative, or litigation-driven conclusions\n\nAttorneys should avoid asking broad or vague questions. Each question should build on the last, directly linking the witness’s background, the data analyzed, and the conclusions reached. [...] The attorney should present this information through straightforward questioning to elicit expert witness testimony effectively. It helps to organize the testimony chronologically and by category—education, professional work, applied experience—so the judge can assess the full scope of the witness’s qualifications.\n\nAn updated curriculum vitae (CV) should be included in the discovery process and may be entered into the record to support the qualification.",
//             "score": 0.5518883,
//             "favicon": "https://www.naegeliusa.com/favicon.ico"
//         },
//         {
//             "title": "[PDF] family-division-guidelines-trials-and-hearings.pdf",
//             "url": "https://santaclara.courts.ca.gov/system/files/family/family-division-guidelines-trials-and-hearings.pdf",
//             "content": "streamline the presentation of evidence. Parties must discuss the expected testimony of each witness, and the admissibility of each proposed exhibit. Parties should specifically confer on their willingness to stipulate to the admission of expert witness hearsay statements pursuant to People v. Sanchez (2016) 63 Cal.4th 665.) Parties must notify the court promptly of any complete or partial settlement, revised time estimates, scheduling issues, or any other matters that may affect the hearing or [...] exhibit lists (not the actual exhibits); (3) witness lists; (4) objections to any proposed witnesses and exhibits; (5) a list of deposition transcripts that might be lodged; (6) stipulations; and (7) any in limine (pre-trial) motions and responses. Trial briefs must be filed, served, and then lodged with the trial department at least five court days before the trial. (Cal. R. Ct. 5.394.) In addition, parties must send their Exhibit List in Word format to the trial department. The email address [...] trial. Failure to complete a trial within the time estimate may result in a mistrial. All participants (the parties, attorneys, and witnesses) must appear in person for trials and evidentiary hearings unless otherwise ordered by the court. I. Pre-Trial Submissions Represented parties must electronically file all trial materials. Self-represented parties may file trial materials either in hard copy with the clerk’s office or electronically. Required trial materials include: (1) trial briefs; (2)",
//             "score": 0.54753727,
//             "favicon": "https://santaclara.courts.ca.gov/themes/custom/jcc_components/favicon.ico"
//         },
//         {
//             "title": "Federal Rule of Evidence 702 - Harvard Law Review",
//             "url": "https://harvardlawreview.org/print/vol-138/federal_rule-of-evidence-702/",
//             "content": "> A witness who is qualified as an expert by knowledge, skill, experience, training, or education may testify in the form of an opinion or otherwise if the proponent demonstrates to the court that it is more likely than not that:\n\n> (a) the expert’s scientific, technical, or other specialized knowledge will help the trier of fact to understand the evidence or to determine a fact in issue;\n\n> (b) the testimony is based on sufficient facts or data; [...] The admissibility of expert testimony in federal courts is governed by the standard set out in Rule 702 of the Federal Rules of Evidence (Rule 702).1 According to the Supreme Court’s interpretation of the Rule, set out in Daubert v. Merrell Dow Pharmaceuticals, Inc.,2 courts must play a “gatekeeping” role, ensuring that only expert testimony that the court deems reliable is admitted and presented to the jury.3 But in recent years, critics have expressed concerns that some courts are failing in [...] The Advisory Committee explained that there were two purposes behind the changes. First, to “clarify and emphasize that expert testimony” should only be admitted if the testimony meets the “more likely than not” or “preponderance of the evidence” standard.37 The Committee further noted that some courts had held, based on “an incorrect application of Rules 702 and 104(a),” that “critical questions of the sufficiency of an expert’s basis, and the application of the expert’s methodology, are",
//             "score": 0.54187006,
//             "favicon": "https://harvardlawreview.org/wp-content/uploads/2023/03/cropped-hlr_512-32x32.png"
//         },
//         {
//             "title": "The Basics of Expert Witness Retention and Disclosure",
//             "url": "https://clarkcountybar.org/the-basics-of-expert-witness-retention-and-disclosure/",
//             "content": "16.1(a)(2)(B)(i)–(vi). The report must include a complete statement of the expert’s opinions and the basis for the opinions, the facts or data considered in forming the opinions, and the exhibits which will be used to summarize or support the opinions. Id. These requirements modify NRS 50.305, which only requires disclosure of the facts and data an expert bases their opinion on if the judge so requires. [...] ### II. Disclosure Requirements for Expert Witnesses\n\nGenerally, parties are required to disclose their expert witnesses 90 days prior the close of discovery, but the deadline is ultimately controlled by the Court’s scheduling order. See NRCP 16.1(a)(2)(A); NRCP 16.1(a)(2)(E)(i)(a).\n\n#### A. Retained Experts [...] the transcripts and necessary disclosures to your expert as soon as you have them. Otherwise, you risk having an untimely and/or incomplete disclosure which can have serious consequences. See NRCP 37(c)(1)(A)–(C); see also NRCP 37(b)(1). The Court may limit the expert’s testimony or even strike them altogether which can have case-ending implications. Id.",
//             "score": 0.46599558,
//             "favicon": "https://clarkcountybar.org/wp-content/uploads/2024/07/cropped-CCBA_Logo_2024-Purple-642165-favicon-180x180.png"
//         },
//         {
//             "title": "When Cross-Examining an Expert, Follow the Rules (Most of the Time)",
//             "url": "https://www.hklaw.com/en/insights/publications/2024/12/when-cross-examining-an-expert-follow-the-rules-most-of-the-time",
//             "content": "Litigation attorney Dan Small published a column in Massachusetts Lawyers Weekly continuing his series on the Farmer Grain elevator explosion criminal case and the lessons he gleaned from it. This article focuses on cross-examining expert witnesses and the rules surrounding them. Mr. Small recounts that during the trial, the defense counsel's expert witness gave a brief, streamlined presentation, one that he could easily have left to his own expert to counter. However, a nagging voice in his [...] head told him the expert's analysis was too smooth, and in violation of the late Irving Younger's \"Ten Commandments of Cross-Examination,\" he began questioning the witness. After a couple of \"disastrous\" questions, he realized the expert's testimony was \"only an inch deep,\" and he proceeded to spend the next hour methodically tearing it down. The experience taught him the importance of listening to one's instincts; although rules exist for a reason, he says, trial lawyers are the captains of [...] their ships, and if they know their case and believe in themselves, bending or breaking the rules from time to time can prove successful.",
//             "score": 0.46249792,
//             "favicon": "https://www.hklaw.com/favicon.ico"
//         },
//         {
//             "title": "California Expert Witness Rules: What Litigators Need to Know",
//             "url": "https://www.expertinstitute.com/resources/insights/california-expert-witness-rules/",
//             "content": "The initial exchange of expert information must be served 50 days before trial or 20 days after the service of a trial date, whichever is closer to the trial",
//             "score": 0.3539422,
//             "favicon": "https://res.cloudinary.com/theexpertinstitute-com/image/upload/v1691179021/cdn/favicon.ico"
//         },
//         {
//             "title": "What Restrictions Are Placed on Expert Witnesses? Understanding ...",
//             "url": "https://www.forensisgroup.com/resources/expert-legal-witness-blog/what-restrictions-are-placed-on-expert-witnesses-understanding-the-limits",
//             "content": "Courts impose restrictions to ensure expert testimony remains reliable ... courts commonly prohibit paying a witness based on testimony or case outcome.",
//             "score": 0.35267037,
//             "favicon": "https://www.forensisgroup.com/favicon.ico"
//         },
//         {
//             "title": "[PDF] Chapter 19 Expert Witness Depositions",
//             "url": "https://northerndistrictpracticeprogram.org/wp-content/uploads/2024/11/5.-Chapter-19-Expert-Witness-Depositions.pdf",
//             "content": "Identity of Testifying Experts. Under the current FRCP 26, parties are required to disclose to other parties the identity of any expert witnesses to be used at",
//             "score": 0.30213413,
//             "favicon": "https://northerndistrictpracticeprogram.org/favicon.ico"
//         },
//         {
//             "title": "Key Duties of an Expert Witness Attorneys Must Know - LITILI Group",
//             "url": "https://litiligroup.com/duties-of-an-expert-witness/",
//             "content": "Image 19: preparing expert witnesses, deposition preparation, expert testimony tips, legal witness readiness Preparing Expert Witnesses for Deposition\n   Image 20: cost of medical expert witness, expert witness fees, budgeting expert testimony, hiring experts cost Breaking Down the Cost of A Medical Expert Witness\n   Image 21: expert witness testimony, expert influence in court, winning legal cases, expert testimony importance Why Expert Witness Testimony Can Make or Break Your Case\n   Image 22: Daubert standard expert witness, admissibility rules, medical litigation experts, Daubert criteria How A Daubert Standard Expert Witness Can Help Your Case\n   Image 23: medical malpractice expert, medical trial expert, expert testimony impact, malpractice case witnesses The Power of a Medical Malpractice Expert [...] If you are a human seeing this field, please leave it empty.  \n\nCopyright 2024 LITLI Group, Inc. | Powered by: Matyx | Privacy Policy | Online Policies",
//             "score": 0.2534039,
//             "favicon": "https://litiligroup.com/wp-content/uploads/2021/10/Screenshot-2021-10-14-164547.png"
//         },
//         {
//             "title": "Understanding Expert Report Requirements in Federal Court",
//             "url": "https://www.forensisgroup.com/resources/expert-legal-witness-blog/difference-between-federal-rule",
//             "content": "Who Must Provide a Full Report? Under Rule 26(a)(2)(B), a retained expert, someone hired specifically to offer testimony, must submit a detailed written report.",
//             "score": 0.25024387,
//             "favicon": "https://www.forensisgroup.com/favicon.ico"
//         },
//         {
//             "title": "[PDF] local rules - central district of california 6/1/2025",
//             "url": "https://www.cacd.uscourts.gov/sites/default/files/documents/2025%20June%20LRs%20Chap%201.pdf",
//             "content": "Applicability. ......................................................................34 L.R. 16-2 Meeting of Counsel Before Final Pretrial Conference. .....34 L.R. 16-2.1 Subject Matter Jurisdiction. ..................................35 L.R. 16-2.2 Stipulation to Facts. ..............................................35 L.R. 16-2.3 Disclosure of Exhibits. ..........................................35 L.R. 16-2.4 Disclosure of Witnesses. .......................................35 L.R. 16-2.5 Expert [...] Chapter I - xi L.R. 54-3.5 Depositions. ..........................................................67 L.R. 54-3.6 Witness Fees. .........................................................69 L.R. 54-3.7 Interpreter’s Fees..................................................69 L.R. 54-3.8 Docket Fees. ..........................................................69 L.R. 54-3.9 Court-Appointed Experts, Masters, Commissioners, and Receivers. ......................................70 L.R. 54-3.10 [...] Witnesses. ..................................................35 L.R. 16-2.6 Evidentiary Matters. .............................................35 L.R. 16-2.7 Depositions. ..........................................................35 L.R. 16-2.8 Contentions of Law and Fact ................................36 L.R. 16-2.9 Settlement. .............................................................36 L.R. 16-3 Disclosure of Graphic and Illustrative Material. ..............36 L.R. 16-4 Memorandum of",
//             "score": 0.11980942,
//             "favicon": "https://santaclara.courts.ca.gov/themes/custom/jcc_components/favicon.ico"
//         },
//         {
//             "title": "A Forensic Science-Based Model for Identifying and Mitigating ...",
//             "url": "https://jaapl.org/content/53/2/172",
//             "content": "A Forensic Science-Based Model for Identifying and Mitigating Forensic Mental Health Expert Biases | Journal of the American Academy of Psychiatry and the Law This article adapts Dror’s model to forensic mental health, exploring how biases influence data collection and interpretation and proposing mitigation strategies like Linear Sequential Unmasking-Expanded (LSU-E). Dror1 proposes two main pathways to bias: the fallacies experts embrace, including the bias blind spot, and the ways the human brain processes information, described in his pyramidal structure.3 We suggest that Dror’s approach to minimizing cognitive contamination through the linear sequential unmasking of information processing method can also be applied toward minimizing bias in forensic mental health evaluations. OpenUrlPubMedGoogle Scholar:+A+general+approach+for+improving+decision+making+as+well+as+minimizing+noise+and+bias&publication_year=2021&journal=Forensic+Sci+Int+Synerg&volume=3)",
//             "score": 0.98534,
//             "favicon": "https://jaapl.org/sites/all/themes/highwire/jcore_1/favicon.ico"
//         },
//         {
//             "title": "Evidence Synthesis, Qualitative and Implementation Methods",
//             "url": "https://www.monash.edu/medicine/sphpm/divisions/evidence-synthesis-qualitative-and-implementation-methods",
//             "content": "We specialise in using evidence synthesis, qualitative methods and implementation science to understand the full lived experience of health system users and",
//             "score": 0.98436,