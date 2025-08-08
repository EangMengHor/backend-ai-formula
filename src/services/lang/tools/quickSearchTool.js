import { tool } from "@langchain/core/tools";
import { fetchUrlsMetadata } from "../../../getMetadataOfUrl.js";
import { sonar, sonarPro, sonarReason } from "../llmModels.js";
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
// 3 concurrent requests is a good balance between speed and API rate limits
const limit = pLimit(3);

function getModelFromComplexity(complexity) {
    try {
        if (complexity <= 0.3) {
            return sonar;
        }
        else if (complexity <= 0.6) {
            return sonarPro;
        } else {
            return sonarReason;
        }
    } catch (error) {
        console.error("Error getting model from complexity:", error);
        throw error;
    }
}

// Wrap performSearch with retry logic (3 retries, 2s delay for search API calls)
const performSearchWithRetry = wrapWithRetry(async function performSearch(query, complexity) {
    try {
        const perplexityLLM = await perplexityLLm(getModelFromComplexity(complexity)).invoke([
            new SystemMessage(`
You are an expert research assistant providing comprehensive, accurate information from reliable sources.
Your mission:
- Deliver thorough, well-researched answers using credible, authoritative sources
- Prioritize recent, primary sources when available
- Provide clear, factual responses with proper citations
Preferred sources (in order of preference):
1. Government/Official: .gov, .edu, central banks, regulatory bodies, official statistics
2. Financial/Economic: Major exchanges, SEC filings, established financial institutions, reputable financial media (Bloomberg, Reuters, WSJ, FT)
3. Academic/Scientific: Peer-reviewed journals, research institutions, academic publications
4. Industry/Technical: Standards organizations, official documentation, established industry publications
Guidelines:
- Use the most recent reliable data available
- When possible, cross-reference multiple sources
- Include publication dates and direct URLs in citations
- If conflicting information exists, present different viewpoints with sources
- Be comprehensive but concise in your analysis
- If information is limited or unavailable, clearly state so rather than speculating
`),
            new HumanMessage(`
Search query: ${query}
Please provide a comprehensive response with:
1. Direct answer to the query using available reliable sources
2. Recent data when relevant 
3. Multiple source citations with publication dates and URLs
4. Clear indication if information is limited, conflicting, or unavailable
5. Context and background when helpful for understanding

Current date(): ${currDateInStr()}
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
                        const { query, complexityScore } = searchItem;
                        console.log(`Starting search ${index + 1}/${searchQueries.length}: "${query}" (complexity: ${complexityScore})`);
                        ctx.socket.emitLoadingStatus(`Searching: ${query} (${index + 1}/${searchQueries.length})`);

                        const result = await performSearchWithRetry(query, complexityScore);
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