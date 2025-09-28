import Bottleneck from "bottleneck"
import { queryPinecone } from "../../pineconeStore.js"
import { knowledge } from "../../../constants.js"
import { openaiLLm } from "../llms"
import { GPT4_1 } from "../llmModels"
import z from "zod"
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

const bottleneck = new Bottleneck({
    minTime: 100 // approximately 10 requests per second
})

export async function agenticRAG({
    query,
    limit,
    maxRecuriveDepth = 5,
    RAG = {
        namespace,
        vectorStore,
        embeddingModel
    },
    options = {
        RAGAwareness: "",
        queryPreprocessing: false
    }
} = {
        RAG: {
            indexName: "newvector1",
            namespace: "newlyvv-ai-formula-1",
            embeddingModel: textLarge3
        },
        options: {
            RAGAwareness: knowledge,
            queryPreprocessing: false
        }
    }) {
    try {

        const llm = openaiLLm(GPT4_1)

        if (limit > 200) {
            limit = 200 // Pinecone limit
        }

        const initialQuery = query

        if (options.queryPreprocessing) {

            const queryLLMWithStructuredResponse = llm.withStructuredOutput(z.object({
                refinedRAGAwareQuery: z.array(z.string()).describe("you will be provided with user's input,and the goal is to retrieve the intelligence framework that are most relevent to increase the context for final agent to provide highly intelligence response, for that use the context that is available in knowledge base and understand user's query to list out all the most relvent framework and formulas ")
            }))

            const response = await queryLLMWithStructuredResponse.invoke([
                new SystemMessage("you are RAG query processing agent that provide most relevent intelligence framework for the user's input")
                new HumanMessage(`user's input: ${initialQuery}`)
            ])


        }

        // initial query
        const data = await queryPinecone(
            query,
            limit,
            {
                indexName: RAG?.indexName,
                namespace: RAG?.namespace,
                embeddingModel: RAG?.embeddingModel
            }
        );

        console.log("Pinecone query results:", data);
        return data

    } catch (error) {



    }
}

(
    async function () {
        agenticRAG({
            query: ""
        })
    }
)