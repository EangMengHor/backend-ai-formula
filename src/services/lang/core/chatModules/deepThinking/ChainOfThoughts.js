import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { GPT4_1 } from "../../../llmModels.js";
import { openaiLLm } from "../../../llms.js";
import { chainOfThoughtsSystemPrompt, knowledgeDataPrefix } from "../../../chat/SYSTEM_PROMPT.js";

export async function chainOfThoughts(ctx, state) {
    try {

        const prompt = ctx.prompt || "";
        const socket = ctx.socket;

        const llm = openaiLLm(GPT4_1)

        const maxInteration = 30;
        const currInteraction = 0
        let cotArr = ""; // changed from array to string
        socket.emitLoadingStatus("Deep Thinking");
        while (currInteraction <= maxInteration) {

            const response = await llm.stream([
                new SystemMessage(` ${chainOfThoughtsSystemPrompt}
                Context:
                Existing chain of thoughts: ${cotArr.length > 0 ? cotArr : "none"}
                
                framework and formula knowledge 
                ${knowledgeDataPrefix}
                ${JSON.stringify(ctx.knowledgeData) || ""}
                ${currInteraction == maxInteration - 1 && `this is the last iteration, so provide a final summary of the chain of thoughts. since we reached ${maxInteration} iterations, generate last thought`}
                If prior thoughts exist (${cotArr.length}) , use them as context to generate the next logical continuation — not as isolated input but as a thinking stream that builds naturally.
                
                `),
                new HumanMessage(`
                    ${prompt}.

                    make sure not to answer the question , since last agent will take your CoT and answer the question you just need to think and provide the next thought in the chain of thought. which is accurate and add value in the final answer. you can suggest what should be included in output based on chain of thoughs. Cot must be valuable and efficient in length, dont make it full of fluff and non sense, it must be solving problem and step by step progressing.
                    `)
            ])

            let gatheredResponse = "";
            for await (const chunk of response) {
                console.log("Chunk received:", chunk);
                gatheredResponse += chunk.content;
                if (chunk.content && chunk.content.trim() !== "") {
                    socket.emitNextThought(chunk.content);
                }
            }
            socket.emitNextThought("||")
            const nextThought = gatheredResponse;
            socket.emitNextThought(nextThought);
            console.log("Next Thought:", nextThought);
            cotArr += nextThought; // append to string
            console.log(nextThought, "<new", cotArr.length, ">", nextThought.includes("<endCot>"),)
            if (nextThought.includes("<endCot>") || cotArr.length >= maxInteration) {
                console.log("Ending chain of thoughts.");
                socket.emitNextThought("endCot");
                break;
            }
        }

        ctx.cot = cotArr;

        return {
            cot: cotArr,
            nextGoalData: [],
            nextStepResponses: [],
        }
    } catch (error) {

        console.error("Error in chainOfThoughts:", error);
        ctx.socket.errorEvent(`An error occurred while generating chain of thoughts ${error.message}`, true);
        return {
            cot: [],
            nextGoalData: [],
            nextStepResponses: [],
        };

    }
}