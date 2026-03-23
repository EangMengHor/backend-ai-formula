import Bottleneck from "bottleneck"
import { queryPinecone } from "../../pineconeStore.js"
import { frameworkAwareness, knowledge, textLarge3 } from "../../../config/constants.js"
import { anthropicLLm, grokLLm, openaiLLm } from "../llms.js"
import { CLAUDE_4, GPT4_1, GROK_4_fast, GROK_4_fast_reason } from "../llmModels.js"
import z from "zod"
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { wrapWithRetry } from "../../../utils/utils.js"
import { logCost } from "../core/costLogger.js"

const bottleneck = new Bottleneck({
    minTime: 100 // approximately 10 requests per second
})

async function agenticRAG({
    query,
    limit,
    maxRecuriveDepth = 5,
    conversationId,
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

        const llm = grokLLm(GROK_4_fast)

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
            // Log cost for Grok-4-Fast
            if (conversationId) {
                const inputText = "you are RAG query processing agent that provide most relevent intelligence framework for the user's input. must return RAG optimized query. which can directly be used to search vector store. 2-3 words " + RAGAwareness + `user's input: ${initialQuery}`;
                const outputText = JSON.stringify(response);
                await logCost(conversationId, "Agentic RAG - Query Preprocessing", "Grok-4-Fast", inputText, outputText);
            }
            if (!response || !response?.refinedRAGAwareQuery) {
                throw new Error("Invalid response from LLM for query preprocessing");
            }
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
                newQuery: z.array(z.string()).describe("list of new queries to perform additional RAG lookup if not satisfied. RAG optimized query. 2-3 words"),
                reason: z.string().describe("reasoning for the decision")
            })

            const llmWithDecision = llm.withStructuredOutput(decisionSchema)

            const response = await llmWithDecision.invoke([
                new SystemMessage(`
You are a highly capable reasoning agent tasked with validating and expanding RAG outputs. 
Your mission is not just to check sufficiency but to actively interrogate the gaps. your limitation will be defined by user , so always obey that as priority

Rules:  


-Chain Querying:  
 When data is insufficient, generate multiple new targeted queries.  
 Each new query should:  
 Go deeper into frameworks, sub-concepts, or formulas that align with the user’s query.  
 Explore related but not directly stated angles (e.g., synonyms, supporting context).  
 Use a **progressive chain** approach: first broaden coverage, then narrow into precise parts.  
- . **Framework Awareness**:  
 Explicitly prioritize known frameworks (ARCS, ARCF, OmniSynth, V Framework, Helios).  
 Ensure Helios is always checked for relevance.  
 Use supporting data to cross-validate matches.  
 prioritize dont mean you always just keep pushing those, consider as fundamental , you need to also extract other relvent framework. 
-  **Decision Logic**:  
If sufficient data exists: return a clear statement of sufficiency with reasoning.  
 If insufficient: return a structured list of new, deeper queries with rationale for each.  
 Do not stop at shallow matches — keep pushing until the data can plausibly satisfy the query.  

Output must always include:  
- **Sufficiency Check**: Yes/No + reasoning.  
- **If No**: A set of at least 3–5 refined chain queries, written to directly probe deeper.  

there is case where you are not always trying to map the 2 entity - 1. user query 2. RAG data , there can be 3rd entity like RAG awareness, which may restrict you to output the query that are out of that boundary, so always use RAG awareness to validate your queries. dont try to just mix the queyr because Vector store reranking algorithm may reject those query.
`),
                new SystemMessage(`User's query: ${query}\nExisting RAG data: ${allRag}`),
                new HumanMessage(RAGAwareness),
            ], {
                timeout: 180000 // 3 minutes
            })


            console.log("Decision response:", response)

            // Log cost for Grok-4-Fast
            if (conversationId) {
                const decisionInputText = `
You are a highly capable reasoning agent tasked with validating and expanding RAG outputs. 
Your mission is not just to check sufficiency but to actively interrogate the gaps. your limitation will be defined by user , so always obey that as priority

Rules:  


-Chain Querying:  
 When data is insufficient, generate multiple new targeted queries.  
 Each new query should:  
 Go deeper into frameworks, sub-concepts, or formulas that align with the user’s query.  
 Explore related but not directly stated angles (e.g., synonyms, supporting context).  
 Use a **progressive chain** approach: first broaden coverage, then narrow into precise parts.  
- . **Framework Awareness**:  
 Explicitly prioritize known frameworks (ARCS, ARCF, OmniSynth, V Framework, Helios).  
 Ensure Helios is always checked for relevance.  
 Use supporting data to cross-validate matches.  
 prioritize dont mean you always just keep pushing those, consider as fundamental , you need to also extract other relvent framework. 
-  **Decision Logic**:  
If sufficient data exists: return a clear statement of sufficiency with reasoning.  
 If insufficient: return a structured list of new, deeper queries with rationale for each.  
 Do not stop at shallow matches — keep pushing until the data can plausibly satisfy the query.  

Output must always include:  
- **Sufficiency Check**: Yes/No + reasoning.  
- **If No**: A set of at least 3–5 refined chain queries, written to directly probe deeper.  

there is case where you are not always trying to map the 2 entity - 1. user query 2. RAG data , there can be 3rd entity like RAG awareness, which may restrict you to output the query that are out of that boundary, so always use RAG awareness to validate your queries. dont try to just mix the queyr because Vector store reranking algorithm may reject those query.
` + `User's query: ${query}\nExisting RAG data: ${allRag}` + RAGAwareness;
                const decisionOutputText = JSON.stringify(response);
                await logCost(conversationId, `Agentic RAG - Decision Iteration ${iteration}`, "Grok-4-Fast", decisionInputText, decisionOutputText);
            }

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


export const agenticRag = bottleneck.wrap(
    wrapWithRetry(agenticRAG, 3, 2000)
) 