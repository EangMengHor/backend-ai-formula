// this agent takes knowledge graph user chat context and new user chat and check if the knowledge graph is relevent or not

import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { GPT4_1 } from "./llmModels.js";
import { openaiLLm } from "./llms.js";

export async function workflowNamer(someAgents) {
    try {
        const llm = openaiLLm(GPT4_1);

        const validator = await llm.invoke([
            new SystemMessage(`

        you will be given some agents that user want to group and name that group of agents so give it very short and good name.
        dont give any lable or anything like here is your group name or something just directly give the name of group.

        it must be purpose oriented and unique not same based on some frequest keywords
                `),
            new HumanMessage(`
                        Agent Group : ${JSON.stringify(someAgents)}
                    `),
        ]);

        console.log("Validator Agent Output:", validator);
        return validator.content;
    } catch (error) {
        console.error("Validator Agent Error:", error.message);
        throw new Error(`Validator Agent Error: ${error.message}`);
    }
}
