import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { inputGuardrailSchema } from "../../../Schema.js"
import { GPT4_1 } from "../llmModels.js"
import { openaiLLm } from "../llms.js"
import { inputGuardrailSystemPrompt } from "../chat/SYSTEM_PROMPT.js"

export async function inputGuardrail(prompt, context) {
    try {

        const llm = openaiLLm(GPT4_1)
        const llmWithStructuredRes = llm.withStructuredOutput(inputGuardrailSchema)

        const exploitationDetectionLLm = await llmWithStructuredRes.invoke([
            new SystemMessage(inputGuardrailSystemPrompt),
            new HumanMessage(`
                here is chat context and prompt:
                give your accurate decision, it must be justified and clear it should not detect everything as exploitation or abuse, you must be accurate.

                and strictly follow the schema below:


                <Prompt>${prompt}</Prompt>
                <Context>${context}</Context>
            `)
        ])
        console.log("exploitationDetectionLLm", exploitationDetectionLLm)
        return exploitationDetectionLLm.isExploitingTheSystem == true ? true : false


    } catch (error) {

        throw new Error("Your Input is not valid,Maybe explotation and abuse detected!!")

    }
}