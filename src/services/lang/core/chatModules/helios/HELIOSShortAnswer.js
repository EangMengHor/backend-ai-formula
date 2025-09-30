import { GPT4_1 } from "../../../llmModels.js";
import { openaiLLm } from "../../../llms.js";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { currDateInStr } from "../../../prompts/arx_system_config.js";
import { restrictedAccessOfSystem } from "../../../chat/SYSTEM_PROMPT.js";
export async function HELIOSShortAnswer(ctx, _) {
    try {
        const llm = openaiLLm(GPT4_1)
        ctx?.socket?.emitLoadingStatus("Executing Helios Plan")
        const response = await llm.stream([
            new SystemMessage(`you are HELIOS AI Model , you will be given intelligence framework, search data , user's query and chat memory, answer the user's question in very clean, professional and concise manner`),
            new SystemMessage(`Date : ${currDateInStr()}`),
            new SystemMessage(`Here Are Intelligence Framework, you need to understand this frameworks and use them to enhance the overall response : ${ctx.HELIOS_RAGData}`),
            new SystemMessage(`${ctx.isAdmin ? restrictedAccessOfSystem : "-"}`),
            new SystemMessage(`here is Search Data that you can use to answer user's query : ${ctx.HELIOS_SearchData}`),
            new SystemMessage(`here is chat memory that you can use to understand user's context : ${ctx.processedChatHistory}`),
            new HumanMessage(`user's query : ${ctx.prompt}`),
        ])

        let finalAnswer = ""
        for await (const chunk of response) {
            if (chunk.content) {
                finalAnswer += chunk.content
                ctx.socket?.emit("helios_short_answer", chunk.content);
            }
        }
        ctx.HELIOS_finalAnswer += `<finalAnswer>
        ${finalAnswer}
        </finalAnswer>`
        ctx.HELIOS_Exe_agent_Response = finalAnswer
        console.log("Final Answer:", finalAnswer);
        ctx.socket?.emit("helios_short_answer_complete", "complete");
        return {
            heliosWorkDone: "Short Answering Done !"
        }
    } catch (error) {
        console.error("Error in HELIOSShortAnswer:", error);
        throw error;
    }
}