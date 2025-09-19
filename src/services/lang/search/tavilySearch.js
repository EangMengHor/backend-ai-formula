import pLimit from "p-limit";
import { tavily } from "@tavily/core";
import Bottleneck from "bottleneck";
import envVariables from "../../../envConfig.js";
import rateLimit from "../../../services/rateLimit.js";

/**
 * Run Tavily realtime search over multiple queries with optional image randomness.
 *
 * @param {Object} params
 * @param {string|string[]} [params.query=[]]
 * @param {boolean|"random"} [params.includeImages="random"]   true | false | "random"
 * @param {"general"|"news"|"finance"|"academic"|"code"|"legal"|"health"} [params.topic="general"]
 * @param {number} [params.concurrency=5]                     Max concurrent Tavily calls
 * @returns {Promise<{images: Array, citations: Array, results: Array}>}  Normalized Tavily responses
 */
export async function realtimeSearchTavily({
    query = [],
    includeImages = "random",
    concurrency = 5,
}) {
    // Random toggle for images
    const imagesFlag =
        includeImages === "random" ? Math.random() < 0.5 : Boolean(includeImages);

    const client = tavily({ apiKey: envVariables.TAVILY_API_KEY });
    const limit = pLimit(concurrency);

    // Create rate limiter for Tavily
    const limiter = new Bottleneck({
        reservoir: rateLimit.tavily.request,
        reservoirRefreshAmount: rateLimit.tavily.request,
        reservoirRefreshInterval: rateLimit.tavily.per,
        maxConcurrent: concurrency * 2, // Allow some buffer
    });

    // Normalize `query` into an array of strings
    let items = [];
    if (typeof query === "string") {
        items = [query];
    } else if (Array.isArray(query)) {
        items = query.map((q) =>
            typeof q === "string" ? q : q.query
        );
    }

    const tasks = items.map((q) =>
        limit(async () => {
            const options = {
                includeAnswer: "advanced",
                includeFavicon: true,
                includeImages: imagesFlag,
                searchDepth: "advanced",
                autoParameters: true,
                maxResults: 15,
                timeRange: "y",
                topic: "general"
            };

            const response = await limiter.schedule(() => client.search(`${q}`, options));
            console.log(`Search completed for query: ${JSON.stringify(response.autoParameters)}`);
            // Return normalized structure for each query
            return {
                query: q,
                answer: response.answer || "No answer available",
                rawResponse: response // Keep original for debugging if needed
            };
        })
    );

    const searchResults = await Promise.all(tasks);

    // Collect all images from all search results
    const allImages = [];
    const allCitations = [];

    searchResults.forEach((result) => {
        if (result.rawResponse.images) {
            allImages.push(...result.rawResponse.images.map(img => img.url));
        }
        if (result.rawResponse.results) {
            allCitations.push(...result.rawResponse.results.map(r => ({
                title: r.title,
                url: r.url,
                content: r.content,
                score: r.score,
                favicon: r.favicon
            })));
        }
    });

    // Return normalized structure
    return {
        images: allImages,
        citations: allCitations,
        results: searchResults.map(result => ({
            query: result.query,
            answer: result.answer
        }))
    };
}

/* ---------- quick test ---------- */
async function testFinanceCrypto() {
    try {
        const results = await realtimeSearchTavily({
            query: [
                "bitcoin price",
                "ethereum price",
            ],
            includeImages: "random",
        });

        console.log("Normalized Response Structure:");
        console.log(`Images: ${results.images.length} items`);
        console.log(`Citations: ${results.citations.length} items`);
        console.log(`Results: ${results.results.length} queries`);
        console.log("\nSample Result:");
        console.log(JSON.stringify(results, null, 2));
    } catch (err) {
        console.error("Test failed:", err);
    }
}

// testFinanceCrypto(); // uncomment to run
