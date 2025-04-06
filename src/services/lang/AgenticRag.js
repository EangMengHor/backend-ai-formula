import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { Annotation, StateGraph, MessagesAnnotation } from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import {
    SystemMessage,
    ToolMessage
} from "@langchain/core/messages";
import { openaiLLm } from "./llms";
import { GPT4o } from "./llmModels";

// Graph state
const StateAnnotation = Annotation.Root({
    knowledgeBaseData:Annotation,
    vectorSearchQuery:Annotation,
    limit:Annotation,
    prompt:Annotation,
});


// Define tools


// 1. vector database 
const vectorStore = tool(
    async ({ limit, query }) => {
        const result = await queryPinecone('ai-formula-1', query, limit);
        console.log(result)
        return result;
    },
    {
        name: "vector_store_knowledge",
        description: "Use vector base knowledge base to get the formulas and frameworks needed to resolve user's query",
        schema: z.object({
            limit: z.number().describe("how much document to retrive from vector base range is 5-30"),
            query: z.string().describe("query to search in vector base, this should be stand alone term that we need to search for resolving user's query it can be from user's question or some data or details from framework we have available"),
        })
    }
);

// Augment the LLM with tools
const tools = [vectorStore];
const toolsByName = Object.fromEntries(tools.map((tool) => [tool.name, tool]));
const llmWithTools = openaiLLm(GPT4o).bindTools(tools);

// Nodes evaluate the response
async function llmCall(state) {
    console.log("llmCall", state);
    // LLM decides whether to call a tool or not
    const result = await llmWithTools.invoke([
        {
            role: "system",
            content: `You are an intelligent assistant designed to help users by analyzing their queries and leveraging data from a vector database. Your primary objective is to provide accurate and concise answers based on the provided information.
            >you dont have to give the answer but to evaluate the data gathered from vector database and results

            Guidelines:
            1. You will receive a summary report of the vector database content.
            2. Analyze the user's query in conjunction with the vector database results.
            3. Your response must be grounded in the data provided by the user and the vector database.

            Inputs:
            - Vector Database Report: ${ARX_SYSTEM_CONFIG}
            - User Prompt: ${state.prompt}
            - Vector Database Results: ${state.knowledgeBaseData.map((item) => item.pageContent).join(",")}

            Output:
            - Provide a clear and well-structured response based on the available data.
            `
        },
        ...state.messages
    ]);

    return {
        messages: [result]
    };
}

