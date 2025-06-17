import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import {
    chatMemoryDataPrefix,
    currentDatePrompt,
    endGoalFinderAndPlanner,
    knowledgeDataPrefix,
    restrictedAccessOfSystem,
    userPrompt
} from "../../../chat/SYSTEM_PROMPT.js";
import { GPT4_1_NANO } from "../../../llmModels.js";
import { openaiLLm } from "../../../llms.js";

export async function getEndGoal(ctx, state) {
    const socket = ctx.socket;
    const isAdmin = ctx.isAdmin || false;
    const processedChatHistory = ctx.processedChatHistory || "";

    socket.emitDefineGoal();

    try {
        const llm = openaiLLm(GPT4_1_NANO);
        const endGoal = await llm.stream([
            new SystemMessage(
                `you are chain oof thoughts generator your job is to create chain of thoughts for user.
${currentDatePrompt}

-- knowledge start

${ctx.knowledgeData || ""}
${knowledgeDataPrefix}

-- knowledge end

-- chat history start

<ContextStart> ${processedChatHistory} <ContextEnd>
${chatMemoryDataPrefix}

-- chat history end

${!isAdmin && restrictedAccessOfSystem}
`
            ),
            new HumanMessage(`${userPrompt(ctx.prompt)}`)
        ]);

        let gatheredResponse = "";
        for await (const chunk of endGoal) {
            gatheredResponse += chunk.content;
            socket.emitContent(chunk.content);
        }

        return {
            endGoal: gatheredResponse,
            nextGoalData: [],
            nextStepResponses: [],
        };
    } catch (error) {
        console.error("Error in getEndGoal:", error);
        socket.emit("error", { message: goalGenerationError, isBreakage: true });

        return {
            endGoal: "Error occurred while defining the goal",
            nextGoalData: [],
            nextStepResponses: [],
            workflowExecution: [
                ...(state.workflowExecution || []),
                workflowExecution.endGoal,
            ],
        };
    }
}