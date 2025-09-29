import { GPT4_1 } from "../../../llmModels";
import { openaiLLm } from "../../../llms";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { currDateInStr } from "../../../prompts/arx_system_config";
import { restrictedAccessOfSystem } from "../../../chat/SYSTEM_PROMPT";
export async function HELIOSShortAnswer(ctx, _) {
    try {
        const llm = openaiLLm(GPT4_1)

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

        return finalAnswer;
    } catch (error) {

        console.error("Error in HELIOSShortAnswer:", error);
        throw error;

    }
}