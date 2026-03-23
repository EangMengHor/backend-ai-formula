import { expandedFinancialQueryOutput } from "../../../config/Schema.js";
import { CLAUDE_sonnat, GPT4o_mini } from "../llmModels.js";
import { anthropicLLm, openaiLLm } from "../llms.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { expandedFinancialQueryGeneralPrompt, layerOnePrompt, layerTwoPrompt } from "./prompts.js";
import { ChatOpenAI } from "@langchain/openai";
const llm = anthropicLLm(CLAUDE_sonnat);
const llmWithStructuredOutput = llm.withStructuredOutput(expandedFinancialQueryOutput)
export async function financialQueryExpanderAgent(prompt, layer) {
    try {
        const invoker = await llmWithStructuredOutput.invoke([
            new SystemMessage(`
                ${expandedFinancialQueryGeneralPrompt}

                ${layer == 1 ? layerOnePrompt : layerTwoPrompt}
`),
            new HumanMessage(prompt + "< this is the input. must be less then 2")
        ])
        const response = invoker.expandedQueries;
        console.log("Expanded Query Response:", response);
        return response;
    } catch (error) {
        console.error("Error in financialQueryExpanderAgent:", error);
        throw new Error("An error occurred while expanding the financial query.");
    }
}