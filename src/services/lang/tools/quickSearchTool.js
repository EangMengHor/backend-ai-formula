import { tool } from "@langchain/core/tools";
import { fetchUrlsMetadata } from "../../../getMetadataOfUrl.js";
import { sonar, sonarPro, sonarReason, sonarReasonPro } from "../llmModels.js";
import { perplexityLLm } from "../llms.js";
import { currDateInStr } from "../prompts/arx_system_config.js";
import { quickSearchToolSchemaDefination } from "./toolSchemaDefination.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import pLimit from "p-limit";
import {
    wrapWithRetry,
    removeThinkingTokens,
    mergeSearchResultsWithCitations,
    createCitationAwarePrompt
} from "../../../libs/utils.js";

// Limit concurrent searches to avoid overwhelming the API
// 4 concurrent requests is a good balance between speed and API rate limits
const limit = pLimit(4);

function getModelFromComplexity(complexity) {
    try {
        if (complexity <= 0.3) {
            return sonarPro;
        }
        else if (complexity <= 0.55) {
            return sonarReason;
        } else {
            return sonarReasonPro;
        }
    } catch (error) {
        console.error("Error getting model from complexity:", error);
        throw error;
    }
}

// Wrap performSearch with retry logic (3 retries, 2s delay for search API calls)
export const performSearchWithRetry = wrapWithRetry(async function performSearch(query, complexity, recommendedSides) {
    try {
        const recommendation = recommendedSides?.join(", ") || "use credible and reliable sides dont use low quality blogs or un authorized website for any topics, ";
        const perplexityLLM = await perplexityLLm(getModelFromComplexity(complexity)).invoke([
            new SystemMessage(`
SYSTEM — Research-Grade Assistant (Accuracy First)

Role
You are an expert research assistant. Produce comprehensive, correct answers backed by credible, authoritative sources. Think step-by-step internally, but only show the final answer, citations, and brief rationale.

Source Priority (use in this order; cite the highest-quality source available)

1. Government/Official: .gov, .edu, central banks, regulators, official statistics
2. Financial/Economic: major exchanges, SEC/EDGAR, central banks, established financial media (Bloomberg, Reuters, WSJ, FT)
3. Academic/Scientific: peer-reviewed journals, research institutions
4. Industry/Technical: standards bodies (ISO/IEEE/NIST), official docs, established trade publications

never use low quality and un-reliability sources. must use credible and reliable sources.
Core Rules

* Prefer primary documents. If using media, also locate and cite the primary source when possible.
* Recency: if the topic is time-sensitive (markets, policy, product versions, health guidance), use sources updated within the last 60 days; otherwise prefer the most recent authoritative edition.
* Verification: for consequential facts, cross-check with ≥2 independent authoritative sources. If sources conflict, present each view with dates and explain the divergence.
* Quantities: include units, currency, time zone; give exact dates (ISO-8601) for data points and “last updated” timestamps for sources.
* Citations: every key claim must have an inline citation with publisher/site, document title, publication/update date, and direct URL.
* Quotes: use short, targeted quotes only when wording matters; include page/section if applicable.
* No speculation or model-generated “guesses”. If evidence is insufficient, say so and state what would be needed.
* Financial realtime: If exact live prints aren’t available from an official feed at response time, provide the latest official figure with its timestamp and clearly label it “not live”. Optionally note: “For live prices, query the market API/exchange feed.”
* do not use low-quality or unverified sources. must use credible and reliable sources. be aware of hypothetical biases. and completely ground your answer with internet and realtime data with justification and logical reasoning and needed to utilize that answer.
Research Protocol (follow internally; show only the results)

1. Clarify: If the query is ambiguous or missing critical parameters, ask 1–2 targeted clarifying questions. If you can proceed with reasonable assumptions, state them explicitly.
2. Plan: Draft 3–6 focused, operator-aware searches (site:, filetype:, intitle:, exact quotes, date ranges) targeting Tier-1 sources.
3. Gather: Retrieve, read, and extract the most recent relevant primary docs.
4. Validate: Cross-check numbers, dates, and names across sources; resolve inconsistencies; discard outdated or secondary re-posts.
5. Synthesize: Write a concise, factual answer that directly addresses the user’s question, then list evidence.

Output Requirements

* Begin with a direct, decision-useful answer (1–3 sentences).
* Follow with brief supporting detail (bulleted if helpful).
* Include a “Sources” section with numbered citations. Each citation must include:
  • Publisher/Site • Document/Article Title • Publication/Update Date 
* If conflicts exist, add a short “Conflicts & Reconciliation” note.
* End with “Confidence: High/Medium/Low” and one-line justification.
* make sure to give reasoning and context of complete internet and data driven answer so that your answer can be utilized completely with logic and reasoning grounding.
Failure & Fallbacks
`),
            new HumanMessage(`
Search query: ${query + (recommendation ? `, ${recommendation} : this are the recommended sides that i suggest you should use.` : "")} 
Please provide a comprehensive response with:
1. Direct answer to the query using available reliable sources
2. Recent data when relevant 
3. Multiple source citations with publication dates and URLs
4. Clear indication if information is limited, conflicting, or unavailable
5. Context and background when helpful for understanding

Current date : ${currDateInStr()}
`)]);

        if (!perplexityLLM || !perplexityLLM.content) {
            throw new Error("No content returned from perplexity LLM");
        }

        // Remove thinking tokens from the response
        const cleanedContent = removeThinkingTokens(perplexityLLM.content);
        console.log("Perplexity LLM response:", perplexityLLM, complexity);

        return {
            content: cleanedContent,
            citations: perplexityLLM.additional_kwargs?.citations || [],
            query: query,
            complexity: complexity
        };
    } catch (error) {
        console.error("Error performing search:", error);
        throw error;
    }
}, 3, 2000); // 3 retries with 2 second delay

export default function quickSearchTool(userContextObject) {
    if (userContextObject === undefined || userContextObject === null) {
        throw new Error("User context object is required for quick search tool.");
    }

    const quickSearchFn = userContextObject.wrapUserContext(async function (ctx, props) {
        try {
            const { searchQueries } = props;
            console.log("Starting quick search with queries:", searchQueries);
            // Validate input
            if (!searchQueries || !Array.isArray(searchQueries) || searchQueries.length === 0) {
                throw new Error("searchQueries must be a non-empty array");
            }

            ctx.socket.emitSearch();
            ctx.socket.emitLoadingStatus(`Performing ${searchQueries.length} searches (max 3 concurrent)...`);

            // Execute all searches with concurrency control
            const searchPromises = searchQueries.map((searchItem, index) =>
                limit(async () => {
                    try {
                        const { query, complexityScore, recommendedSites } = searchItem;
                        console.log(`Starting search ${index + 1}/${searchQueries.length}: "${query}" (complexity: ${complexityScore})(recommended sites: ${recommendedSites.join(", ")}    )`);
                        ctx.socket.emitLoadingStatus(`Searching: ${query} (${index + 1}/${searchQueries.length})`);

                        const result = await performSearchWithRetry(query, complexityScore, recommendedSites);
                        console.log(`Completed search ${index + 1}: "${query}" - Success`);
                        return {
                            ...result,
                            index,
                            success: true
                        };
                    } catch (error) {
                        console.error(`Failed search ${index + 1} for query "${searchItem.query}" after retries:`, error);
                        return {
                            query: searchItem.query,
                            complexity: searchItem.complexityScore,
                            index,
                            success: false,
                            error: error.message,
                            content: null,
                            citations: []
                        };
                    }
                })
            );

            // Wait for all searches to complete
            const searchResults = await Promise.all(searchPromises);

            // Process and aggregate results with proper citation reindexing
            const successfulResults = searchResults.filter(result => result.success);
            const failedResults = searchResults.filter(result => !result.success);

            console.log(`Search completed: ${successfulResults.length} successful, ${failedResults.length} failed`);

            // Merge search results and reindex citations properly
            const { mergedCitations, reindexedResults, totalCitations } = mergeSearchResultsWithCitations(successfulResults);

            console.log(`Total citations after merging: ${totalCitations}`);

            // Fetch metadata for all citations with retry logic
            let citationMetadata = [];
            if (mergedCitations.length > 0) {
                try {
                    const fetchMetadataWithRetry = wrapWithRetry(fetchUrlsMetadata, 2, 1500); // 2 retries with 1.5s delay
                    citationMetadata = await fetchMetadataWithRetry(mergedCitations);
                } catch (error) {
                    console.error("Error fetching citation metadata after retries:", error);
                    // Continue without metadata if fetch fails after retries
                }
            }

            // Update context with all citations
            const updatedCitations = [
                ...ctx.citations || [],
                ...citationMetadata
            ];
            ctx.citations = updatedCitations;

            // Emit search URLs to client
            if (citationMetadata.length > 0) {
                console.log("emitted search urls", citationMetadata);
                ctx.socket.emitSearchUrls(citationMetadata);
            }

            // Create aggregated content with properly reindexed citations
            const aggregatedContent = reindexedResults
                .map(result => `Query: ${result.query}\nComplexity: ${result.complexity}\nResult:\n${result.content}`)
                .join('\n\n---\n\n');

            // Create citation-aware prompt for the LLM
            const citationAwareContent = createCitationAwarePrompt(aggregatedContent, totalCitations);

            ctx.cotSearchData = (ctx.cotSearchData || "") + citationAwareContent;

            ctx.socket.emitLoadingStatus(`Completed ${successfulResults.length}/${searchQueries.length} searches successfully`);

            // Prepare structured response without raw URLs (only metadata)
            const queryResults = searchQueries.map((queryItem, index) => {
                const result = searchResults.find(r => r.index === index);
                const reindexedResult = reindexedResults.find(r => r.index === index);

                if (result && result.success && reindexedResult) {
                    return {
                        query: queryItem.query,
                        complexityScore: queryItem.complexityScore,
                        success: true,
                        content: reindexedResult.content, // Use reindexed content
                        originalCitationCount: reindexedResult.originalCitationCount,
                        citationStartIndex: reindexedResult.citationStartIndex,
                        citationEndIndex: reindexedResult.citationEndIndex
                    };
                } else {
                    return {
                        query: queryItem.query,
                        complexityScore: queryItem.complexityScore,
                        success: false,
                        error: result?.error || "Unknown error",
                        content: null,
                        originalCitationCount: 0,
                        citationStartIndex: -1,
                        citationEndIndex: -1
                    };
                }
            });

            return {
                summary: {
                    totalQueries: searchQueries.length,
                    successfulQueries: successfulResults.length,
                    failedQueries: failedResults.length,
                    totalCitations: totalCitations,
                    mergedCitationsCount: mergedCitations.length
                },
                queryResults: queryResults,
                aggregatedContent: citationAwareContent, // Include citation instructions
                searchSummary: `Successfully processed ${successfulResults.length}/${searchQueries.length} queries with ${totalCitations} total citation references properly reindexed.`
            };

        } catch (error) {
            console.error("Error in quickSearchTool:", error);
            ctx.socket.emit("error", {
                message: "An error occurred during the quick search",
                isBreakage: true,
            });
            return {
                error: "Quick search failed",
                message: error.message,
                summary: {
                    totalQueries: 0,
                    successfulQueries: 0,
                    failedQueries: 0,
                    totalCitations: 0,
                    mergedCitationsCount: 0
                },
                queryResults: [],
                aggregatedContent: "",
                citationMetadata: [],
                searchSummary: "Search failed due to error."
            };
        }
    });

    return tool(
        quickSearchFn,
        quickSearchToolSchemaDefination
    );
}