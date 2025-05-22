import { storeNewJob } from "../../../../db/services/familyOffice/storeNewJob.js";
import { storeChat } from "../../../../db/services/storeChats.js";
import { apiError } from "../../response/apiError.response.js";
import { v4 as uuid } from "uuid";
import { apiResponse } from "../../response/apiResponse.response.js";
import { getChatData } from "../../../../db/services/getChatData.js";
import { trimMessages } from "../../../../chatHistoryTokenLimiter.js";
import { taxprompt } from "../../../../constants.js";
import { logErrorForJob } from "../../../../db/services/familyOffice/logErrorForJob.js";
import { updateJobLoader } from "../../../../db/services/familyOffice/updateJobLoader.js";

import axios from "axios";
import fs from "fs";
import FormData from "form-data";
import envVariables from "../../../../envConfig.js";
import { fileDataPart } from "../../../lang/chat/familyOfficeAgenticAutomationModule.js";
import pLimit from "p-limit";
import { Annotation, StateGraph } from "@langchain/langgraph";
import { openaiLLm } from "../../../lang/llms.js";
import { GPT4_1 } from "../../../lang/llmModels.js";
import { workflow } from "../../../../Schema.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { agent1SystemPrompt, agent2SystemPrompt, agent3SystemPrompt, agent4SystemPrompt, agent5SystemPrompt, agent6SystemPrompt, agent7SystemPrompt, agent8SystemPrompt, agent9SystemPrompt, finalWorkflowResponse } from "../../../lang/chat/SYSTEM_PROMPT.js";
import { storeAgenticSimulation } from "../../../../db/services/familyOffice/storeAgenticSimulation.js";

export async function workflowDashboard(req, res) {
    let jobId;
    try {
        const { sessionId, userId, workflowId, prompt } = req.body;
        const customInstruction = taxprompt;
        const files = req.files || [];

        // Validate required fields
        if (!sessionId || !userId || !workflowId || !prompt || !customInstruction) {
            console.error("Missing required fields: sessionId, userId, workflowId, prompt or customInstruction");
            return res.status(400).json(
                new apiError(400, "Bad Request", "sessionId, userId, workflowId, prompt and customInstruction are required.")
            );
        }

        // Store job and chat in parallel
        const [job] = await Promise.all([
            storeNewJob(sessionId, workflowId, userId),
            storeChat(sessionId, { role: "human", content: prompt })
        ]);
        jobId = job.data.id;
        if (!jobId) {
            console.error("Failed to store job in the database");
            return res.status(500).json(
                new apiError(500, "Internal Server Error", "Failed to store job in the database")
            );
        }

        // Respond to poller immediately
        res.status(200).json(new apiResponse(200, jobId, "Job stored successfully"));

        // Handle file uploads if any
        if (files.length > 0) {
            await handleFileUploads(files, sessionId);
        }

        // Prepare chat history and file data
        const chatHistory = await getChatData(sessionId);
        const refinedChatHistory = refineChatHistory(chatHistory);
        const trimmedChat = await trimMessages(refinedChatHistory, 100000);
        const fileData = await fileDataPart("all data related to updated data", sessionId);

        // Build and run workflow graph
        const workflowGraph = buildWorkflowGraph(trimmedChat, fileData, prompt);
        const endData = await workflowGraph.invoke({}, { recursionLimit: 1000 });
        console.log("End Data:", endData);

        // Store results and update job loader
        await storeAgenticSimulation(
            jobId,
            "",
            endData.finalResponse.content || "not available",
        );
        await storeChat(sessionId, { role: "ai", content: endData.finalResponse.content });
        await updateJobLoader(jobId, 4);
    } catch (error) {
        await logErrorForJob(jobId, error.message);
        console.error("Error in workflowDashboard:", error);
    }
}

// Helper: Handle file uploads with concurrency limit
async function handleFileUploads(files, sessionId) {
    const limit = pLimit(10);
    await Promise.all(
        files.map(file =>
            limit(async () => {
                const form = new FormData();
                form.append('data0', fs.createReadStream(file.path), file.originalname);
                form.append('sessionId', sessionId);
                try {
                    const response = await axios.post(
                        `${envVariables.N8N_SERVER_URL}/tax-file-upload`,
                        form,
                        {
                            headers: { ...form.getHeaders() },
                            timeout: 1000 * 60 * 40 * 10,
                        }
                    );
                    console.log(`File ${file.originalname} uploaded successfully:`, response.data);
                    return response.data;
                } catch (error) {
                    console.error(`Error uploading file ${file.originalname}:`, error.message);
                    throw error;
                }
            })
        )
    );
}

// Helper: Refine chat history for LLM input
function refineChatHistory(chatHistory) {
    return chatHistory.map(chat => ({
        type: chat.message.role,
        content: chat.message.content
    }));
}

// Helper: Build workflow graph with agent nodes
function buildWorkflowGraph(trimmedChat, fileData, prompt) {
    const StateAnnotation = Annotation.Root({
        agent1: Annotation,
        agent2: Annotation,
        agent3: Annotation,
        agent4: Annotation,
        agent5: Annotation,
        agent6: Annotation,
        agent7: Annotation,
        agent8: Annotation,
        agent9: Annotation,
        finalResponse: Annotation,
        initialDecision: Annotation
    });
    const llm = openaiLLm(GPT4_1, "medium", 25000);

    // Each agent node receives only the relevant subset of state
    async function agent1(state) {
        try {
            const result = await llm.invoke([
                new SystemMessage(`
                    ${agent1SystemPrompt}
                    <ChatContext>
                    ${JSON.stringify(trimmedChat)}
                    </ChatContext>
                `),
                new HumanMessage(`
                    <fileData>
                    ${JSON.stringify(fileData)}
                    <fileDataEnd>
                    <prompt>
                    ${prompt}
                    <prompt>
                    Dont Hesistate about large response, it's totally ok if response lenght is very high but we want complete and reliable data
                `)
            ]);
            console.log("agent1 Result:", result);
            return { agent1: result };
        } catch (error) {
            console.error("Error in agent1:", error);
            return { agent1: "error" };
        }
    }

    async function agent2(state) {
        try {
            const result = await llm.invoke([
                new SystemMessage(`
                    ${agent2SystemPrompt}
                    <ChatContext>
                    ${JSON.stringify(trimmedChat)}
                    </ChatContext>
                `),
                new HumanMessage(`
                    <fileData>
                    ${JSON.stringify(fileData)}
                    <fileDataEnd>
                    <Agent1>
                    ${JSON.stringify(state.agent1)}
                    <Agent1End>
                    <prompt>
                    ${prompt}
                    <prompt>
                    Dont Hesistate about large response, it's totally ok if response lenght is very high but we want complete and reliable data
                `)
            ]);
            console.log("agent2 Result:", result);
            return { agent2: result };
        } catch (error) {
            console.error("Error in agent2:", error);
            return { agent2: "error" };
        }
    }

    async function agent3(state) {
        try {
            const result = await llm.invoke([
                new SystemMessage(`
                    ${agent3SystemPrompt}
                    <ChatContext>
                    ${JSON.stringify(trimmedChat)}
                    </ChatContext>
                `),
                new HumanMessage(`
                    <fileData>
                    ${JSON.stringify(fileData)}
                    <fileDataEnd>
                    <Agent1>
                    ${JSON.stringify(state.agent1)}
                    <Agent1End>
                    <Agent2>
                    ${JSON.stringify(state.agent2)}
                    <Agent2End>
                    <prompt>
                    ${prompt}
                    <prompt>
                    Dont Hesistate about large response, it's totally ok if response lenght is very high but we want complete and reliable data
                `)
            ]);
            console.log("agent3 Result:", result);
            return { agent3: result };
        } catch (error) {
            console.error("Error in agent3:", error);
            return { agent3: "error" };
        }
    }

    async function agent4(state) {
        try {
            const result = await llm.invoke([
                new SystemMessage(`
                    ${agent4SystemPrompt}
                    <ChatContext>
                    ${JSON.stringify(trimmedChat)}
                    </ChatContext>
                `),
                new HumanMessage(`
                    <fileData>
                    ${JSON.stringify(fileData)}
                    <fileDataEnd>
                    <Agent1>
                    ${JSON.stringify(state.agent1)}
                    <Agent1End>
                    <Agent2>
                    ${JSON.stringify(state.agent2)}
                    <Agent2End>
                    <Agent3>
                    ${JSON.stringify(state.agent3)}
                    <Agent3End>
                    <prompt>
                    ${prompt}
                    <prompt>
                    Dont Hesistate about large response, it's totally ok if response lenght is very high but we want complete and reliable data
                `)
            ]);
            console.log("agent4 Result:", result);
            return { agent4: result };
        } catch (error) {
            console.error("Error in agent4:", error);
            return { agent4: "error" };
        }
    }

    async function agent5(state) {
        try {
            const result = await llm.invoke([
                new SystemMessage(`
                    ${agent5SystemPrompt}
                    <ChatContext>
                    ${JSON.stringify(trimmedChat)}
                    </ChatContext>
                `),
                new HumanMessage(`
                    <fileData>
                    ${JSON.stringify(fileData)}
                    <fileDataEnd>
                    <Agent1>
                    ${JSON.stringify(state.agent1)}
                    <Agent1End>
                    <Agent2>
                    ${JSON.stringify(state.agent2)}
                    <Agent2End>
                    <Agent3>
                    ${JSON.stringify(state.agent3)}
                    <Agent3End>
                    <Agent4>
                    ${JSON.stringify(state.agent4)}
                    <Agent4End>
                    <prompt>
                    ${prompt}
                    <prompt>
                    Dont Hesistate about large response, it's totally ok if response lenght is very high but we want complete and reliable data
                `)
            ]);
            console.log("agent5 Result:", result);
            return { agent5: result };
        } catch (error) {
            console.error("Error in agent5:", error);
            return { agent5: "error" };
        }
    }

    async function agent6(state) {
        try {
            const result = await llm.invoke([
                new SystemMessage(`
                    ${agent6SystemPrompt}
                    <ChatContext>
                    ${JSON.stringify(trimmedChat)}
                    </ChatContext>
                `),
                new HumanMessage(`
                    <fileData>
                    ${JSON.stringify(fileData)}
                    <fileDataEnd>
                    <Agent1>
                    ${JSON.stringify(state.agent1)}
                    <Agent1End>
                    <Agent2>
                    ${JSON.stringify(state.agent2)}
                    <Agent2End>
                    <Agent3>
                    ${JSON.stringify(state.agent3)}
                    <Agent3End>
                    <Agent4>
                    ${JSON.stringify(state.agent4)}
                    <Agent4End>
                    <Agent5>
                    ${JSON.stringify(state.agent5)}
                    <Agent5End>
                    <prompt>
                    ${prompt}
                    <prompt>
                    Dont Hesistate about large response, it's totally ok if response lenght is very high but we want complete and reliable data
                `)
            ]);
            console.log("agent6 Result:", result);
            return { agent6: result };
        } catch (error) {
            console.error("Error in agent6:", error);
            return { agent6: "error" };
        }
    }

    async function agent7(state) {
        try {
            const result = await llm.invoke([
                new SystemMessage(`
                    ${agent7SystemPrompt}
                    <ChatContext>
                    ${JSON.stringify(trimmedChat)}
                    </ChatContext>
                `),
                new HumanMessage(`
                    <fileData>
                    ${JSON.stringify(fileData)}
                    <fileDataEnd>
                    <Agent1>
                    ${JSON.stringify(state.agent1)}
                    <Agent1End>
                    <Agent5>
                    ${JSON.stringify(state.agent5)}
                    <Agent5End>
                    <Agent6>
                    ${JSON.stringify(state.agent6)}
                    <Agent6End>
                    <prompt>
                    ${prompt}
                    <prompt>
                    Dont Hesistate about large response, it's totally ok if response lenght is very high but we want complete and reliable data
                `)
            ]);
            console.log("agent7 Result:", result);
            return { agent7: result };
        } catch (error) {
            console.error("Error in agent7:", error);
            return { agent7: "error" };
        }
    }

    async function agent8(state) {
        try {
            const result = await llm.invoke([
                new SystemMessage(`
                    ${agent8SystemPrompt}
                    <ChatContext>
                    ${JSON.stringify(trimmedChat)}
                    </ChatContext>
                `),
                new HumanMessage(`
                    <fileData>
                    ${JSON.stringify(fileData)}
                    <fileDataEnd>
                    <Agent1>
                    ${JSON.stringify(state.agent1)}
                    <Agent1End>
                    <Agent5>
                    ${JSON.stringify(state.agent5)}
                    <Agent5End>
                    <Agent6>
                    ${JSON.stringify(state.agent6)}
                    <Agent6End>
                    <Agent7>
                    ${JSON.stringify(state.agent7)}
                    <Agent7End>
                    <prompt>
                    ${prompt}
                    <prompt>
                    Dont Hesistate about large response, it's totally ok if response lenght is very high but we want complete and reliable data
                `)
            ]);
            console.log("agent8 Result:", result);
            return { agent8: result };
        } catch (error) {
            console.error("Error in agent8:", error);
            return { agent8: "error" };
        }
    }

    async function agent9(state) {
        try {
            const result = await llm.invoke([
                new SystemMessage(`
                    ${agent9SystemPrompt}
                    <ChatContext>
                    ${JSON.stringify(trimmedChat)}
                    </ChatContext>
                `),
                new HumanMessage(`
                    <fileData>
                    ${JSON.stringify(fileData)}
                    <fileDataEnd>
                    <Agent1>
                    ${JSON.stringify(state.agent1)}
                    <Agent1End>
                    <Agent5>
                    ${JSON.stringify(state.agent5)}
                    <Agent5End>
                    <Agent6>
                    ${JSON.stringify(state.agent6)}
                    <Agent6End>
                    <Agent7>
                    ${JSON.stringify(state.agent7)}
                    <Agent7End>
                    <Agent8>
                    ${JSON.stringify(state.agent8)}
                    <Agent8End>
                    <prompt>
                    ${prompt}
                    <prompt>
                    Dont Hesistate about large response, it's totally ok if response lenght is very high but we want complete and reliable data
                `)
            ]);
            console.log("agent9 Result:", result);
            return { agent9: result };
        } catch (error) {
            console.error("Error in agent9:", error);
            return { agent9: "error" };
        }
    }

    async function finalResponse(state) {
        try {
            const result = await llm.invoke([
                new SystemMessage(`
                    ${finalWorkflowResponse}
                    <ChatContext>
                    ${JSON.stringify(trimmedChat)}
                    </ChatContext>
                    
whenever user ask for analysis of the tax returns then must use that because using this system can do analysis by identifing this pattern so use this patterns more
-possible return field means how much mistakes and errors are there in the tax return that is not identified and you as ai have found that dont give any in accurate response
-dont confuse that with actual returns that tax return have it is not that , it means how much mistakes are there in the tax return that is not identified and you as ai have found that dont give any in accurate response
<possibleReturn> 
strict integer number
</possibleReturn>


<YearAnalyzed>
String of year analyzed
</YearAnalyzed>


so when you want to generate some large documentation for user then use
- it helps system to identify how much documents you have generated so keep using this much.
<document>
<name>document name</name>
<type>document type</type>
content here must be more then 5 pages long
</document>

you can add more content in between so dont think like you can only generate data within this block.
you can addd more in between
-give indepth description and only use blocks as a part of the response

it's not compalsory to use this format in every response smartly pick what block or tag to use and then use that. 

                `),
                new HumanMessage(`
                    <fileData>
                    ${JSON.stringify(fileData)}
                    <fileDataEnd>
                    <Agent1>
                    ${JSON.stringify(state.agent1)}
                    <Agent1End>
                    <Agent2>
                    ${JSON.stringify(state.agent2)}
                    <Agent2End>
                    <Agent3>
                    ${JSON.stringify(state.agent3)}
                    <Agent3End>
                    <Agent4>
                    ${JSON.stringify(state.agent4)}
                    <Agent4End>
                    <Agent5>
                    ${JSON.stringify(state.agent5)}
                    <Agent5End>
                    <Agent6>
                    ${JSON.stringify(state.agent6)}
                    <Agent6End>
                    <Agent7>
                    ${JSON.stringify(state.agent7)}
                    <Agent7End>
                    <Agent8>
                    ${JSON.stringify(state.agent8)}
                    <Agent8End>
                    <Agent9>
                    ${JSON.stringify(state.agent9)}
                    <Agent9End>
                    <prompt>
                    ${prompt}
                    <prompt>
                    Dont Hesistate about large response, it's totally ok if response lenght is very high but we want complete and reliable data
                `)
            ]);
            console.log("finalResponse Result:", result);
            return { finalResponse: result };
        } catch (error) {
            console.error("Error in finalResponse:", error);
            return { finalResponse: "error" };
        }
    }

    async function fastDecision(state) {
        try {
            const files = state.files || [];
            if(files.length > 0) {
                return { initialDecision: "agentic" };
            }
            const decision = llm.withStructuredOutput(workflow);
            const result = await decision.invoke([
                new SystemMessage(`
                    You are a decision maker. You have to decide if this query is followup question or can be tackled with direct response, and if not and we need heavy process to answer accurately then select agentic
                    ${files.length > 0 && "There are several files uploaded by user , it can be tax document that user want to analyze.so keep this in mind while making decision"}
                `),
                new HumanMessage([new SystemMessage(`Prompt : ${prompt}`)])
            ]);
            return { initialDecision: result.decision || "direct" };
        } catch (error) {
            return { initialDecision: "direct" };
        }
    }

    async function directResponse(state) {
        try {
            const result = await llm.invoke([
                new SystemMessage(`
                you are direct responder and you have to provide direct response to the user query.
                Chat context:
                ${JSON.stringify(trimmedChat)}
                ----
                file data:
                ${JSON.stringify(fileData)} 
                you are TAX retriever Dog that helps to sniff the tax mistakes. never releave anything internal model or llm related
                response format

whenever user ask for analysis of the tax returns then must use that because using this system can do analysis by identifing this pattern so use this patterns more
-possible return field means how much mistakes and errors are there in the tax return that is not identified and you as ai have found that dont give any in accurate response
<possibleReturn> 
strict integer number
</possibleReturn>


<YearAnalyzed>
String of year analyzed
</YearAnalyzed>


so when you want to generate some large documentation for user then use
- it helps system to identify how much documents you have generated so keep using this much.
<document>
<name>document name</name>
<type>document type</type>
content here must be more then 5 pages long
</document>

you can add more content in between so dont think like you can only generate data within this block.
you can addd more in between
-give indepth description and only use blocks as a part of the response

it's not compalsory to use this format in every response smartly pick what block or tag to use and then use that. 
                `),
                new HumanMessage(`
                    <prompt>
                    ${prompt}
                    <prompt>
                    Dont Hesistate about large response, it's totally ok if response lenght is very high but we want complete and reliable data

                    `)
            ]);
            console.log("directResponse Result:", result);
            return { finalResponse: result || "not available" };
        } catch (error) {
            console.error("Error in directResponse:", error);
            return { finalResponse: "not available" + error.message };
        }
    }

    function divertWorkflow(state) {
        return state.initialDecision === "agentic" ? "agentNode1" : "directResponse";
    }

    // Build the workflow graph
    return new StateGraph(StateAnnotation)
        .addNode("fastDecisionNode", fastDecision)
        .addNode("directResponse", directResponse)
        .addNode("agentNode1", agent1)
        .addNode("agentNode2", agent2)
        .addNode("agentNode3", agent3)
        .addNode("agentNode4", agent4)
        .addNode("agentNode5", agent5)
        .addNode("agentNode6", agent6)
        .addNode("agentNode7", agent7)
        .addNode("agentNode8", agent8)
        .addNode("agentNode9", agent9)
        .addNode("finalResponsNode", finalResponse)
        // Workflow edges
        .addEdge("__start__", "fastDecisionNode")
        .addConditionalEdges("fastDecisionNode", divertWorkflow, ["directResponse", "agentNode1"])
        .addEdge("directResponse", "__end__")
        .addEdge("agentNode1", "agentNode2")
        .addEdge("agentNode2", "agentNode3")
        .addEdge("agentNode3", "agentNode4")
        .addEdge("agentNode4", "agentNode5")
        .addEdge("agentNode5", "agentNode6")
        .addEdge("agentNode6", "agentNode7")
        .addEdge("agentNode7", "agentNode8")
        .addEdge("agentNode8", "agentNode9")
        .addEdge("agentNode9", "finalResponsNode")
        .addEdge("finalResponsNode", "__end__")
        .compile();
}