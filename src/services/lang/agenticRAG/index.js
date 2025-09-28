import Bottleneck from "bottleneck"
import { queryPinecone } from "../../pineconeStore.js"
import { knowledge, textLarge3 } from "../../../constants.js"
import { openaiLLm } from "../llms.js"
import { GPT4_1 } from "../llmModels.js"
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
        namespace: "newlyvv-ai-formula-2",
        indexName: "newvector1",
        embeddingModel: textLarge3
    },
    options = {
        queryPreprocessing: false
    },
    RAGAwareness = "",
} = {
        RAG: {
            indexName: "newvector1",
            namespace: "newlyvv-ai-formula-2",
            embeddingModel: textLarge3
        },
        options: {
            queryPreprocessing: false
        },
        RAGAwareness: "this are the framework and formulas that you need to use and extract the best performing frameworks and formulas to resolve user's query : " + knowledge,
    }) {
    try {

        const llm = openaiLLm(GPT4_1)

        if (limit > 200) {
            limit = 200 // Pinecone limit
        }

        let initialQuery = query
        let initialRag = "  "
        if (options.queryPreprocessing) {

            const queryLLMWithStructuredResponse = llm.withStructuredOutput(z.object({
                refinedRAGAwareQuery: z.array(z.string()).describe("you will be provided with user's input,and the goal is to retrieve the intelligence framework that are most relevent to increase the context for final agent to provide highly intelligence response, for that use the context that is available in knowledge base and understand user's query to list out all the most relvent framework and formulas ")
            }))

            const response = await queryLLMWithStructuredResponse.invoke([
                new SystemMessage("you are RAG query processing agent that provide most relevent intelligence framework for the user's input. must return RAG optimized query. which can directly be used to search vector store."),
                new SystemMessage(RAGAwareness),
                new HumanMessage(`user's input: ${initialQuery}`),
            ])
            console.log("list of framework", response.refinedRAGAwareQuery)

            if (response.refinedRAGAwareQuery.length > 0) {
                initialQuery = response.refinedRAGAwareQuery;
            }
        }

        // initial query
        console.log({
            indexName: RAG?.indexName,
            namespace: RAG?.namespace,
            embeddingModel: RAG?.embeddingModel
        })
        if (initialQuery && Array.isArray(initialQuery)) {
            const RAGData = await Promise.all(
                initialQuery.map(async (q) => {
                    // Example: call Pinecone retriever
                    const result = await queryPinecone(
                        q,
                        limit,
                        null,
                        {
                            
                        }
                    );

                    // Return both query and the retrieved matches
                    return {
                        query: q,
                        results: result.map(r => r.pageContent).join("  <CHUNK>  ") // Adjust based on actual result structure
                    };
                })
            );

            initialRag = RAGData.map(d => {
                return `Query: ${d.query}\nRAG: ${JSON.stringify(d.results)}`;
            }).join("\n\n");

            console.log("Pinecone query results:", initialRag);
        }

        if (maxRecuriveDepth <= 0) {
            return {
                query: initialQuery,
                rag: initialRag,
                stopReason: "no recursive depth provided"
            }
        }

        let iteration = 0
        while(iteration < maxRecuriveDepth) {
            iteration++
            console.log("agenticRAG iteration", iteration)
            


    } catch (error) {

        console.error("Error in agenticRAG:", error);

    }
}

(
    async function () {
        const a = await agenticRAG({
            query: "best investment strategy for bitcoin 2025",
            limit: 40,
            maxRecuriveDepth: 4,
            options: {
                queryPreprocessing: true,
            }
        })
        console.log("final response", a)
        await new Promise((resolve) => setTimeout(resolve, 2000 * 199));
    }
)()