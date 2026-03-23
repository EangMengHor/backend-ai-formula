import { tavily } from "@tavily/core";
import Bottleneck from "bottleneck";
import envVariables from "../../../config/envConfig.js";
import rateLimit from "../../../services/rateLimit.js";

// 🔒 Global, shared Bottleneck instance for Tavily
const tavilyLimiter = new Bottleneck({
    reservoir: rateLimit.tavily.request,            // total requests available
    reservoirRefreshAmount: rateLimit.tavily.request,
    reservoirRefreshInterval: rateLimit.tavily.per, // refresh interval
    maxConcurrent: rateLimit.tavily.concurrency || 100, // default concurrency
});

/**
 * Run Tavily realtime search over multiple queries with optional image randomness.
 *
 * @param {Object} params
 * @param {string|string[]} [params.query=[]]
 * @param {boolean|"random"} [params.includeImages="random"]   true | false | "random"
 * @param {"general"|"news"|"finance"|"academic"|"code"|"legal"|"health"} [params.topic="general"]
 * @returns {Promise<{images: Array, citations: Array, results: Array}>}  Normalized Tavily responses
 */
export async function realtimeSearchTavily({
    query = [],
    includeImages = "random",
    topic = "general",
}) {
    // Random toggle for images
    const imagesFlag =
        includeImages === "random" ? Math.random() < 0.5 : Boolean(includeImages);

    const client = tavily({ apiKey: envVariables.TAVILY_API_KEY });

    // Normalize `query` into an array of strings
    const items = typeof query === "string"
        ? [query]
        : Array.isArray(query)
            ? query.map((q) => (typeof q === "string" ? q : q.query))
            : [];

    // Build tasks with limiter
    const tasks = items.map((q) =>
        tavilyLimiter.schedule(async () => {
            const options = {
                includeAnswer: "advanced",
                includeFavicon: true,
                includeImages: imagesFlag,
                searchDepth: "advanced",
                autoParameters: true,
                maxResults: 15,
                timeRange: "y",
                topic,
            };

            const response = await client.search(q, options);
            console.log(`Search completed for query: ${q}`);

            return {
                query: q,
                answer: response.answer || "No answer available",
                rawResponse: response,
            };
        })
    );

    const searchResults = await Promise.all(tasks);

    // Collect all images and citations
    const allImages = [];
    const allCitations = [];

    searchResults.forEach((result) => {
        if (result.rawResponse.images) {
            allImages.push(...result.rawResponse.images.map((img) => img.url));
        }
        if (result.rawResponse.results) {
            allCitations.push(
                ...result.rawResponse.results.map((r) => ({
                    title: r.title,
                    url: r.url,
                    content: r.content,
                    score: r.score,
                    favicon: r.favicon,
                }))
            );
        }
    });

    return {
        images: allImages,
        citations: allCitations,
        results: searchResults.map((result) => ({
            query: result.query,
            answer: result.answer,
        })),
    };
}

/* ---------- quick test ---------- */
async function testFinanceCrypto() {
    try {
        const results = await realtimeSearchTavily({
            query: ["bitcoin price", "ethereum price"],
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

// testFinanceCrypto(); // Uncomment to run
