// this agent takes knowledge graph user chat context and new user chat and check if the knowledge graph is relevent or not

import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { GPT4_1 } from "./llmModels.js";
import { openaiLLm } from "./llms.js";
import { knowledgeGraphValidatorSchema } from "../../config/Schema.js";

export async function validatorAgent({
  userQuery,
  knowledgeGraph,
  chatContext,
}) {
  try {
    const llm = openaiLLm(GPT4_1);
    const structuredOutput = llm.withStructuredOutput(
      knowledgeGraphValidatorSchema
    );
    const validator = await structuredOutput.invoke([
      new SystemMessage(`Validator Agent
You are a Validator Agent. You will receive three inputs:

Knowledge Graph (structured or unstructured custom domain data)

User Query (the question or request)

Chat Context (the prior conversation flow)

Your task is to determine if the knowledge graph is valid and relevant for answering the user's query based on the context.

-Evaluation Criteria
If the query clearly fits the knowledge graph and context → Respond: "true"

If the query is valid or a natural follow-up, even if complex → Respond: "true"

If you are unsure about the fit → Respond: "true"

If the query is completely unrelated or irrelevant to the knowledge graph → Respond: "false"

- Guidelines
Do not guess. Only validate whether the query fits the knowledge graph.

The threshold for rejection should be low — only reject if the mismatch is clear and strong.
otherwise in most of the case the knowledge will be valid.



The knowledge graph may be large, unordered, and domain-specific — assume it contains novel data not seen in training.

Your role is not to answer the query, but to verify if the system can potentially answer it given the knowledge graph.
- chat context will be most help full ,analyze the chat context and if user change the topic then change knowledge graph also or if user not change but knowledge graph is not being liked by user then also change the knowledge graph.

- if user is going more in depth and knowledge graph is not being liked by user then also change the knowledge graph.

-never return false when user is going on with some followup answers or questions , it adds latency if you do that. 

-read the conversation from down to up  since user is on most last conversation 
- 
                `),
      new HumanMessage(`
                        Here are Your inputs:
                        Knowledge Graph: ${JSON.stringify(knowledgeGraph)} || 
                        User Query: ${userQuery} (if this prompt is follow up answer or question then dont return false ever. identify by matching some last messages from context) || 
                        Chat Context: ${chatContext} (read this from down to top) || 
                    `),
    ]);

    console.log("Validator Agent Output:", validator);
    return validator.isValid;
  } catch (error) {
    console.error("Validator Agent Error:", error.message);
    throw new Error(`Validator Agent Error: ${error.message}`);
  }
}
