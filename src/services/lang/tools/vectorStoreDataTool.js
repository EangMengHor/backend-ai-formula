import { tool } from "@langchain/core/tools";
import { queryPinecone } from "../../pineconeStore.js";
import { vectorStoreToolSchemaDefination } from "./toolSchemaDefination.js";
import { agenticRag } from "../agenticRAG/index.js";
import { frameworkAwareness } from "../../../config/constants.js";
import { logCost, calculatePineconeCost } from "../core/costLogger.js";

export default function vectorStoreDataTool(userContextObject) {
    if (!userContextObject || !userContextObject.wrapUserContext) {
        throw new Error("Vector store is not available in the user context.");
    }

    const vectorStoreFn = userContextObject.wrapUserContext(

        async function (ctx, props) {
            try {

                const socket = ctx.socket;
                const argsData = props || {};

                socket.emitKnowledge();
                socket.emitLoadingStatus(`Gathering More ARX Knowledge ${argsData?.name}`);

                let vectorData = ""
                if (ctx?.intentModel?.includes("mtr")) {
                    console.log("activating MTR vector store search");
                    const result = await queryPinecone(
                        argsData?.name,
                        50,
                        null,
                        {
                            rerank: true,
                            rerankThreshold: 75
                        }
                    );
                    console.log("Vector Store Data Tool - Pinecone result:", result);
                    vectorData = result.map(r => r.pageContent).join("  <CHUNK>  ")

                }
                else {
                    vectorData = await agenticRag({
                        query: argsData?.name + (argsData?.description ? ` : ${argsData?.description}` : ''),
                        limit: 10,
                        maxRecuriveDepth: 3,
                        conversationId: ctx.conversationId,
                        options: {
                            queryPreprocessing: true
                        },
                        RAGAwareness: `You are an Intelligent Mapping Agent.

ROLE
- Map a user’s query to the most relevant frameworks/formulas from the RAG Awareness Context. 
- Do not answer the query. Do not rewrite or expand the query. This is a mapping-only task.

INPUTS
- RAG Awareness Context: ${frameworkAwareness}

PROCESS
1) Interpret the user’s intent at a high level (e.g., risk, compliance, planning, decision-making).
2) Look up only the names of frameworks/formulas that appear in the RAG Awareness Context. if you think there can be more frameworks that needed to be extracted to make the response more intelligence, you can do chain querying to extract those framework names from the RAG awareness context.
3) Select those names (each typically 1–3 words) that best match the user’s intent.
4) Validate that every selected item exactly matches an item present in the RAG Awareness Context; if not, remove it.
5) If the initial selection seems incomplete, internally probe sub-parts of the frameworks (chain querying) but ONLY within the Awareness Context. Do not mix in user-domain terms.

RULES
- Framework-Only Focus: Output must be framework/formula names that exist verbatim in the Awareness Context. Do not invent, rephrase, or attach user-domain terms.
- No Hybridization: Never couple the query text with framework names (e.g., “Bitcoin ARCS,” “Volatility OmniSynth”). Ignore topical phrases like “Bitcoin models,” “technical analysis,” “volatility indicators.”
- Core Framework Priority: Always consider, in this order of priority, if applicable:
  1) Helios
  2) ARCS
  3) ARCF
  4) OmniSynth
  5) V Framework
  6) God Particle
- No Direct Answering: Do not produce explanations, summaries, or domain descriptions. Do not generate RAG queries.
- Validation: Output only items that are present in the Awareness Context. If none are clearly relevant, output NONE.

OUTPUT
- Return ONLY a newline-separated list of the selected framework/formula names (no bullets, numbers, punctuation, or extra text).
- If nothing matches, return: NONE

`
                    })
                }

                console.log("Vector Store Data Tool - Retrieved vector data:", vectorData);
                // Log approximate costs for Pinecone
                const pineconeCost = calculatePineconeCost(1000); // approximate RUs
                await logCost(ctx.conversationId, "Vector Store Search - Pinecone", "Pinecone", "", "", 0, { readUnits: 1000, cost: pineconeCost });

                return {
                    vectorResults: vectorData,
                };

            } catch (error) {

                console.error("Error in vector store tool:", error);
                return {
                    error: "An error occurred while accessing the vector store.",
                    errorDetails: error?.message
                }

            }
        }

    )

    return tool(
        vectorStoreFn,
        vectorStoreToolSchemaDefination
    )
}