import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { GPT4_1_NANO, GPT4o_mini } from "./llmModels.js";
import { openaiLLm } from "./llms.js";
import { isPromptEnhancementNeededSchema } from "../../config/Schema.js";

export async function nonAdminPromptEnhancer(prompt, socket) {
    try {

        const llm = openaiLLm(GPT4_1_NANO);
        const heavyLLM = openaiLLm(GPT4o_mini);


        const needFinderWithStructuredResponse = llm.withStructuredOutput(isPromptEnhancementNeededSchema)

        const needFinder = await needFinderWithStructuredResponse.invoke([
            new SystemMessage("check the user query and if prompt enhancement is neded or not, if needed return true else false"),
            new HumanMessage("" + prompt + "\n\nIs prompt enhancement needed? Respond with 'true' or 'false'.")
        ])
        console.log("needFinder is ", needFinder);

        const isNeeded = needFinder.isNeeded;

        if (isNeeded) {
            socket.emitLoadingStatus("Prompt enhancement needed, enhancing...");
            console.log("Prompt enhancement needed, enhancing...");
            const enhancedPrompt = await heavyLLM.invoke([
                new SystemMessage("You are a prompt enhancer, enhance the prompt to be more specific and detailed."),
                new HumanMessage("" + prompt + "\n\nEnhance this prompt to be more specific and detailed.under 4000 character.dont give any into or summary just give the enhanced prompt as output. nothing like 'here are some data etc. ' or any summary 'this is prompt enhancement' etc. just give the enhanced prompt as output.no markdown just enhanced prompt as a plain TEXT"),
            ]);
            console.log("Enhanced Prompt: ", enhancedPrompt.content);
            socket.emitLoadingStatus("Prompt enhancement completed.");
            return enhancedPrompt.content || prompt;
        }

        else if (!isNeeded) {
            socket.emitLoadingStatus("Good Prompt, No enhancement needed.");
            console.log("Prompt enhancement not needed, returning original prompt.");
            return prompt;
        }
        else {
            return prompt;
        }

    } catch (error) {

        console.error("Error in nonAdminPromptEnhancer:", error);
        socket.emitLoadingStatus(`Error Enhancing Prompt: ${error.message}`);
        return prompt

    }
}