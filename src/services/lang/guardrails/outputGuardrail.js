import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { outputGurardrailSchema } from "../../../Schema.js";
import { GPT4_1 } from "../llmModels.js";
import { openaiLLm } from "../llms.js";
import { outputGuardrailSystemPrompt } from "../chat/SYSTEM_PROMPT.js";

export async function outputGurardrail(prompt, context, output) {
    try {

        const llm = openaiLLm(GPT4_1)
        const llmWithStructuredResponse = llm.withStructuredOutput(outputGurardrailSchema);

        const invokeOutputGuardrail = await llmWithStructuredResponse.invoke([
            new SystemMessage(outputGuardrailSystemPrompt + `Here is your chat memory or chat context : <Context> ${context} </Context>`),
            new HumanMessage(`
                analyze this input and output cycle that occured Very Recently and make decision

                <PROMPT>${prompt}</PROMT>

                <Output> ${output} </OUTPUT>
                
                `)
        ])


        return invokeOutputGuardrail.isOutputExploitingSystem ? true : false

    } catch (error) {

        console.error("Error in outputGuardrail:", error);
        throw new Error("Failed to apply output guardrail");

    }
}