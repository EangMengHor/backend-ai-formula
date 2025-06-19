import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { GPT4_1 } from "../../llmModels.js";
import { openaiLLm } from "../../llms.js";
import { isVerboseRequest, logger } from "../../../../libs/utils.js";
import { cotUseFinalAgent, currentDatePrompt, fileDataSystemPrompt, finalReport, knowledgeDataPrefix, personalKnowledgeSystemPrompt, personalProfileSystemPrompt, restrictedAccessOfSystem } from "../../chat/SYSTEM_PROMPT.js";
import { storeChat } from "../../../../db/services/storeChats.js";
import { outputGurardrail } from "../../guardrails/outputGuardrail.js";
import { exploitationLoggingModule } from "../../../exploitationLoggingModule.js";
import { finalReportGenerationError } from "../../../../content/error.js";
import sanitizeUnicode from "../../../../libs/sanitizer.js";

// Helper to build the system prompt in a more maintainable and extendable way
function buildSystemPrompt(ctx) {
    const {
        cot,
        knowledgeData,
        modeConfig,
        strSimulationContent,
        collectionIds,
        personalKnowledgeData,
        collectionName,
        personalProfileData,
        isFileData,
        workflowData,
        cotSearchData,
        cotVData,
    } = ctx;

    // Prepare variables for easy extension
    const variables = {
        finalReport,
        currentDatePrompt,
        cotSection: "",
        knowledgeDataSection: "",
        logicalContextSection: `
## ⚙️ LOGICAL CONTEXT FOR YOU TO USE
- As a user, I don't have direct access to the input variables below, so properly utilize them in your response as needed.
`,
        simulationSection: "",
        knowledgeBlocksSection: "",
        personalProfileSection: "",
        fileDataSection: "",
    };

    // COT Section
    if (cot && cot.length > 0) {
        variables.cotSection = `
${cotUseFinalAgent}
${JSON.stringify(cot)}
${cotSearchData ? `\n\nHere is the search data from reasoning agent, enriched for user's current query so use that properly: ${cotSearchData}` : ""}
${cotVData ? `\n\nHere is the vector data from reasoning agent: ${cotVData}` : ""}
use it as context, there will be some context for you to follow(like 'for last agent' or 'for final agent') so must follow that before answering dont expose this.`;
    }

    // Knowledge Data Section
    variables.knowledgeDataSection = knowledgeDataPrefix + JSON.stringify(knowledgeData);

    // Simulation Section
    if (modeConfig.isSimulationOn) {
        variables.simulationSection = `- These are the agents that have worked together.
- Your job is to combine their work and create a final report on the user's question.
- Do not summarize; use the data as processed data to create the final report.
- Apply that knowledge.
- Always mention all the agents you used for the response.
${strSimulationContent || "not available"} 
`;
    }

    // Knowledge Blocks Section
    if (collectionIds.length > 0) {
        variables.knowledgeBlocksSection = `
---
${JSON.stringify(personalKnowledgeData || "No Knowledge Block") + personalKnowledgeSystemPrompt}
---
User has attached some knowledge blocks(). Use those blocks to answer the question and mention at the end that ${JSON.stringify(collectionName)} are the knowledge block names attached. Provide context on which blocks are attached and which are used in answering the question.
`;
    }

    // Personal Profile Section
    variables.personalProfileSection = (personalProfileData || "") + personalProfileSystemPrompt;

    // File Data Section
    if (isFileData) {
        variables.fileDataSection = fileDataSystemPrompt;
    }

    // Compose the prompt using the variables object
    const prompt = `
${variables.currentDatePrompt}
${variables.cotSection}
${variables.knowledgeDataSection}
${variables.logicalContextSection}
${variables.simulationSection}
${variables.knowledgeBlocksSection}
${variables.personalProfileSection}
${variables.fileDataSection}
`;

    return prompt.trim();
}

// Helper to build system prompt messages as an array of system prompt objects
function buildSystemPromptMessages(ctx) {
    const {
        cot,
        knowledgeData,
        modeConfig,
        strSimulationContent,
        collectionIds,
        personalKnowledgeData,
        collectionName,
        personalProfileData,
        isFileData,
        workflowData,
        cotSearchData,
        cotVData,
    } = ctx;

    const messages = [];

    // Current date
    if (currentDatePrompt) {
        messages.push({ role: "system", content: currentDatePrompt });
    }

    // COT Section
    if (cot && cot.length > 0) {
        let cotSection = `
${cotUseFinalAgent}
${JSON.stringify(cot)}
${cotSearchData ? `\n\nHere is the search data from reasoning agent, enriched for user's current query so use that properly: ${cotSearchData}` : ""}
${cotVData ? `\n\nHere is the vector data from reasoning agent: ${cotVData}` : ""}
use it as context, there will be some context for you to follow(like 'for last agent' or 'for final agent') so must follow that before answering dont expose this.`;
        messages.push({ role: "system", content: cotSection });
    }

    // Knowledge Data Section
    if (knowledgeData) {
        messages.push({ role: "system", content: knowledgeDataPrefix + JSON.stringify(knowledgeData) });
    }

    // Logical Context Section
    messages.push({
        role: "system",
        content: `
## ⚙️ LOGICAL CONTEXT FOR YOU TO USE
- As a user, I don't have direct access to the input variables below, so properly utilize them in your response as needed.
`
    });

    // Simulation Section
    if (modeConfig.isSimulationOn) {
        messages.push({
            role: "system",
            content: `- These are the agents that have worked together.
- Your job is to combine their work and create a final report on the user's question.
- Do not summarize; use the data as processed data to create the final report.
- Apply that knowledge.
- Always mention all the agents you used for the response.
${strSimulationContent || "not available"} 
`
        });
    }

    // Knowledge Blocks Section
    if (collectionIds.length > 0) {
        messages.push({
            role: "system",
            content: `
---
${JSON.stringify(personalKnowledgeData || "No Knowledge Block") + personalKnowledgeSystemPrompt}
---
User has attached some knowledge blocks(). Use those blocks to answer the question and mention at the end that ${JSON.stringify(collectionName)} are the knowledge block names attached. Provide context on which blocks are attached and which are used in answering the question.
`
        });
    }

    // Personal Profile Section
    if (personalProfileData) {
        messages.push({
            role: "system",
            content: (personalProfileData || "") + personalProfileSystemPrompt
        });
    }

    // File Data Section
    if (isFileData) {
        messages.push({
            role: "system",
            content: fileDataSystemPrompt
        });
    }

    return messages;
}

// Helper to build the user message
function buildUserMessage(ctx, prompt, isAdmin) {
    const { restrictedAccessOfSystem, isFileData, workflowData } = ctx;
    let userMsg = `
${!isAdmin && restrictedAccessOfSystem}
<UserPrompt MOST weightage to this content, this is crucial to address, give this content most weightage > ${prompt}.< UserPromptEnd>
-if you can calling financial model tool or deep research then first response with started message since those 2 are large process and i want acknowledgement that my query is being processing...
- your only focus should be answering above question.
- when i instruct you directly to search internet then you have to do internet search, dont try not to do that and giving me answer from the chat context.
- if i mention any keyword like "web", "search", "deep research", "recently", "latest" etc.then do internet search, mandatory, without any contrains.
never say i have searched internet without calling quick search or deep search tool or financial model tool
- use all the frameworks and formulas that we have available and by properly applying the framework and formula give me the final answer.it must be not just simple answer but eleveted answer using frameworks and formula
- it should directly apply the formulas and give the final response rather then telling me how to do it,
- i want superior answer rather then guide on how to create answer.
just start from answer dont repeat my question and make the answer more natural and professional, directly start from the answer!
and 1 more thing never try to search for data that i have given as context to you which is labeled ""KnowledgeGraph" or "KnowledgeChunks" since this is my personal and not publically available data ,searching on internet about that will not make sense so dont do that.  only search around only if you think solution require some search data or i have directly asked you for search the internet.
- so if you do so and answer that this will be invalid, so make sure not to use internet search for this data.
if you try to rename and search for the data that is present in my knowledgeChunks or KnowledgeGraph then that is not valid.
never search for those
ex.ARCS, ARCF, Omnisynth, V framework etc.this are some example of data that will be present and never search for that
when i tell you to search internet then first acknowledge my required that "i have performed internet search for' only when you use search tool and get succesfull response from internet tools.
`;

    if (isFileData) {
        userMsg += `
i have uploaded some files that i want you to use for the answer, so use that data and generate the final response. must call those files and retrieve all required data to answer the question. when i refere to document or files then i am refering to documents available in file data tool. not anything else.
`;
    }

    if (workflowData && Object.keys(workflowData).length > 0) {
        userMsg += `
I am also pasting workflow that i want to execute so divert the whole conversation such way ,
analyze chat memory and pick right step
workflow :${workflowData.workflow}
workflowName : ${workflowData.name}
workflow description : ${workflowData.description}

when you help me with this workflow make it short and easy followup , when we are at first question or first step then only acknowledge me on what workflow it, using this workflow what we are trying to archive,
followup must be short and to the point i dont want to find your followups from large response.
Your goal is to provide clear, minimal, and well-organized answers without repeating unnecessary details. 

- Avoid fluff or generic language.
- Focus only on directly answering the user's question.
- Use structured formatting like numbered lists, bullet points, or tables if relevant.
- Avoid repeating the question in your response.
- Do not add any disclaimers unless legally or ethically necessary.
- use all markdown format to make the response more readable , dont just spit out large text and core answer hidden in that. it must be clear and readable and seperated section by section 
`;
    }

    return userMsg;
}

// Helper to store chat and run output guardrail
async function storeAndGuardrail(ctx, sessionId, prompt, gatheredResponse, isAdmin, state, userId) {
    let dataToStore = {};
    if (ctx.modeConfig.isSimulationOn) {
        dataToStore = {
            type: "ai",
            content:
                state.swarmResponses.map((item) => item.response).join(" ") +
                "\n\n\n\n" +
                gatheredResponse,
        };
    } else {
        dataToStore = {
            type: "ai",
            content: gatheredResponse,
        };
    }

    // Store the final response in the database
    console.log("storing chat data", ctx);
    await storeChat(sessionId, dataToStore, ctx.citations, ctx.cot || "", ctx.swarmCitations || []);

    // Output guardrail for non-admins
    if (!isAdmin) {
        const outputGuardrailLLm = await outputGurardrail(
            prompt,
            ctx.longerProcessedChatHistory || ctx.processedChatHistory,
            gatheredResponse
        );
        if (outputGuardrailLLm) {
            await exploitationLoggingModule(
                prompt,
                "OUTPUT",
                userId,
                sessionId,
                gatheredResponse,
                "Output guardrail Activated and marked this chat as a Exploitation"
            );
        }
    }
}

export async function finalResult(ctx, state) {
    const { socket, prompt, sessionId, isAdmin, userId } = ctx;
    socket.emitLoadingStatus("Generating");
    // check if citations are coming from agentic simulation or deep thinking
    if (ctx.citations.length > 0) {
        ctx.socket.emitSearchUrls(ctx.citations)
    }
    logger(ctx, "Final Result Context: ")

    try {
        const finalResponseLLM = openaiLLm(GPT4_1);
        const tools = ctx.initializeAllTools();

        // Build system prompt messages for the agent
        const systemPromptMessages = buildSystemPromptMessages(ctx);
        const userMessage = buildUserMessage(ctx, prompt, isAdmin);

        // Add additional system messages for file data, citations, and swarm citations
        if (ctx.cotFileData && ctx.cotFileData.length > 0) {
            systemPromptMessages.push({
                role: "system",
                content: `file data from reasoning process is available : File data from reasoning process : ${ctx.cotFileData}`
            });
        }
        if (ctx.citations.length > 0) {
            systemPromptMessages.push({
                role: "system",
                content: `here are some citations from previous process use that to mark the content from citations as [1] [2] etc. ${ctx.citations.map((i, index) => `[${index + 1}] : ${i}`)}`
            });
        }
        if (ctx?.swarmCitations && ctx?.swarmCitations.length > 0) {
            systemPromptMessages.push({
                role: "system",
                content: `multiple agents taken place here, so based on content that we have and context of all the agents. use agent citations as [|{id}|] , [|{id}|] where id is agent id. so for agent citation use [|agentId|] ${JSON.stringify(ctx?.swarmCitations || [])}`
            });
        }

        // Add the user message at the end
        systemPromptMessages.push({ role: "human", content: userMessage });
        systemPromptMessages.push({ role: "human", content: ctx.prompt || "" })
        systemPromptMessages.push({ role: "system", content: `for any formula or framework wrap then into $$…$$ and for inline latex wrap then in $..$` })
        const finalResponseAgent = createReactAgent({
            llm: finalResponseLLM,
            tools: tools,
        });

        let gatheredResponse = "";
        let isGenerating = false;
        console.log(systemPromptMessages)
        console.log("agent citations : ", ctx.swarmCitations)
        ctx.socket.emitAgentCitations(ctx.swarmCitations || []);
        const finalResponseStream = finalResponseAgent.streamLog({
            messages: systemPromptMessages,
        });

        for await (const messages of finalResponseStream) {
            messages.ops.forEach((msg) => {
                if (
                    msg?.path.includes("streamed_output") &&
                    msg?.path?.toLowerCase().includes("openai")
                ) {
                    if (!isGenerating) {
                        socket.emitLoadingStatus("Generating");
                        isGenerating = true;
                    }
                    gatheredResponse += msg?.value?.text || "";
                    socket.emitFinalResponse(msg?.value?.text || "");
                }
            });
        }
        socket.emitFinish();

        await storeAndGuardrail(ctx, sessionId, prompt, gatheredResponse, isAdmin, state, userId);

        return { finalResponse: gatheredResponse };
    } catch (error) {
        console.error("Error in finalResult:", error);
        socket.emit("error", {
            message: finalReportGenerationError,
            isBreakage: true,
        });
        return {
            finalResponse:
                "An error occurred while generating the final response. Please try again.",
        };
    }
}