import Bottleneck from "bottleneck"
import { queryPinecone } from "../../pineconeStore.js"
import { frameworkAwareness, knowledge, textLarge3 } from "../../../constants.js"
import { grokLLm, openaiLLm } from "../llms.js"
import { GPT4_1, GROK_4_fast } from "../llmModels.js"
import z from "zod"
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

const bottleneck = new Bottleneck({
    minTime: 100 // approximately 10 requests per second
})

async function agenticRAG({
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
        RAGAwareness: "this are the framework and formulas that you need to use and extract the best performing frameworks and formulas to resolve user's query : " + frameworkAwareness,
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
                new SystemMessage("you are RAG query processing agent that provide most relevent intelligence framework for the user's input. must return RAG optimized query. which can directly be used to search vector store. 2-3 words "),
                new HumanMessage(RAGAwareness),
                new HumanMessage(`user's input: ${initialQuery}`),
            ], {
                timeout: 180000 // 3 minutes
            })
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
                            rerank: true,
                            rerankThreshold: 75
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

        let allQueries = Array.isArray(initialQuery) ? initialQuery : [initialQuery]
        let allRag = initialRag
        let stopReason = ""

        let iteration = 0
        while (iteration < maxRecuriveDepth) {
            iteration++
            console.log("agenticRAG iteration", iteration)

            const decisionSchema = z.object({
                isRAGDataSatisfied: z.boolean().describe("whether the current RAG data is sufficient to answer the user's query"),
                newQuery: z.array(z.string()).describe("list of new queries to perform additional RAG lookup if not satisfied")
            })

            const llmWithDecision = llm.withStructuredOutput(decisionSchema)

            const response = await llmWithDecision.invoke([
                new SystemMessage("You are an intelligent agent that evaluates if the existing RAG data is sufficient to fully answer the user's query. Consider the existing RAG data, the user's original query, and the RAG awareness context. If the data is not sufficient, generate new queries to gather more relevant information from the knowledge base."),
                new HumanMessage(RAGAwareness),
                new HumanMessage(`User's original query: ${query}\nExisting RAG data: ${allRag}`)
            ], {
                timeout: 180000 // 3 minutes
            })

            console.log("Decision response:", response)

            if (response.isRAGDataSatisfied) {
                stopReason = "RAG data satisfied"
                break
            }

            if (response.newQuery.length === 0) {
                stopReason = "No new queries generated"
                break
            }

            // Perform RAG on new queries
            const newRAGData = await Promise.all(
                response.newQuery.map(async (q) => {
                    console.log(q,
                        limit,
                        null,
                        {
                            rerank: true,
                            rerankThreshold: 75
                        })
                    const result = await queryPinecone(
                        q,
                        limit,
                        null,
                        {
                            rerank: true,
                            rerankThreshold: 75
                        }
                    );
                    console.log("New RAG query result:", result);
                    return {
                        query: q,
                        results: result.map(r => r.pageContent).join("  <CHUNK>  ")
                    };
                })
            );

            const newRag = newRAGData.map(d => {
                return `Query: ${d.query}\nRAG: ${JSON.stringify(d.results)}`;
            }).join("\n\n");

            allQueries = allQueries.concat(response.newQuery)
            allRag += "\n\n" + newRag

            console.log("Updated RAG data:", allRag)
        }

        if (!stopReason) {
            stopReason = "Max recursive depth reached"
        }

        return {
            queries: allQueries,
            rag: allRag,
            stopReason
        }
    } catch (error) {
        console.error("Error in agenticRAG:", error);
    }
}


export default bottleneck.wrap(agenticRAG)