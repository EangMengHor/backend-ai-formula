import { tool } from "@langchain/core/tools";
import { fetchUrlsMetadata } from "../../../utils/getMetadataOfUrl.js";
import { quickSearchToolSchemaDefination } from "./toolSchemaDefination.js";
import { realtimeSearchTavily } from "../search/tavilySearch.js";
import pLimit from "p-limit";
import {
    wrapWithRetry,
    createCitationAwarePrompt
} from "../../../utils/utils.js";
import { logCost, calculateTavilyCost } from "../core/costLogger.js";


// Wrap performSearch with retry logic (3 retries, 2s delay for search API calls)
export const performSearchWithRetry = wrapWithRetry(async function performSearch(searchQueries) {
    try {
        console.log("Performing search with queries:", searchQueries);

        // Use Tavily search with the query array
        const searchResult = await realtimeSearchTavily({
            query: searchQueries,
            includeImages: "random", // Random image inclusion
            concurrency: 4 // Match our limit
        });

        console.log("Tavily search result:", searchResult);

        if (!searchResult || !searchResult.results) {
            throw new Error("No results returned from Tavily search");
        }

        return {
            results: searchResult.results,
            citations: searchResult.citations || [],
            images: searchResult.images || []
        };
    } catch (error) {
        console.error("Error performing search:", error);
        throw error;
    }
}, 3, 20_000); // 3 retries with 20 second delay

export default function quickSearchTool(userContextObject, schema = quickSearchToolSchemaDefination) {
    if (userContextObject === undefined || userContextObject === null) {
        throw new Error("User context object is required for quick search tool.");
    }

    const quickSearchFn = userContextObject.wrapUserContext(async function (ctx, props) {
        try {
            const { query } = props; // Changed from searchQueries to query to match new schema
            console.log("Starting quick search with queries:", query);

            // Validate input - now expecting simple array of strings
            if (!query || !Array.isArray(query) || query.length === 0) {
                throw new Error("query must be a non-empty array of strings");
            }

            ctx.socket.emitSearch();
            ctx.socket.emitLoadingStatus(`Performing ${query.length} searches`);

            // Execute search with Tavily directly
            const searchResult = await performSearchWithRetry(query);

            console.log(`Search completed: ${searchResult.results.length} results, ${searchResult.citations.length} citations, ${searchResult.images.length} images`);

            ctx.citations = searchResult.citations || [];

            // Handle images from Tavily (keep images untouched as requested)
            if (searchResult.images.length > 0) {
                console.log("Search returned images:", searchResult.images.length);
                ctx.images = searchResult.images;
                // Images are available in searchResult.images but keeping them untouched as per requirement
            }

            // Log Tavily cost (assuming basic search, 1 credit per query)
            const credits = 1; // basic search
            const tavilyCost = calculateTavilyCost(0.008, 'basic', 0, 0); // creditPrice, searchType, successUrls, pages
            await logCost(ctx.conversationId, "Tavily Search", "Tavily", "", "", 0, { credits, cost: tavilyCost });

            // Create aggregated content from search results
            const aggregatedContent = searchResult.results
                .map((result, index) => `Query ${index + 1}: ${result.query}\nAnswer:\n${result.answer}`)
                .join('\n\n---\n\n');

            ctx.cotSearchData = (ctx.cotSearchData || "") + aggregatedContent;

            ctx.socket.emitLoadingStatus(`Completed search successfully with ${searchResult.results.length} results`);

            ctx.socket.emitSearchUrls(searchResult.citations);
            // Return structured response with Tavily format maintained
            return {
                summary: {
                    totalQueries: query.length,
                    successfulQueries: searchResult.results.length,
                    failedQueries: 0, // Tavily doesn't separate success/failure like the old system
                    totalCitations: searchResult.citations.length,
                },
                aggregatedContent: aggregatedContent,
                searchSummary: `Successfully processed ${query.length} queries with ${searchResult.citations.length} citations and ${searchResult.images.length} images.`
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
                },
                queryResults: [],
                aggregatedContent: "",
                citations: [],
                searchSummary: "Search failed due to error." + error.message
            };
        }
    });

    return tool(
        quickSearchFn,
        schema
    );
}
