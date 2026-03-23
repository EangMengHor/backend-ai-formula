import axios from "axios";
import Bottleneck from "bottleneck";
import envVariables from "../../config/envConfig.js";
import { wrapWithRetry } from "../../utils/utils.js";

// Map for Firecrawl freshness filters
const freshnessMap = {
    hour: "qdr:h",
    day: "qdr:d",
    week: "qdr:w",
    month: "qdr:m",
};

// Bottleneck limiter for Firecrawl Growth plan
const firecrawlLimiter = new Bottleneck({
    minTime: 13, // ≈80 req/sec (under 83/sec safe limit)
    reservoir: 5000, // cap to 5000 per minute
    reservoirRefreshAmount: 5000,
    reservoirRefreshInterval: 60 * 1000,
});

async function firecrawlSearch({ query, freshness, limit, sources = ["web", "news"] }) {
    const tbs = freshnessMap[freshness] || freshnessMap["week"];

    return firecrawlLimiter.schedule(async () => {
        try {
            const payload = { query, limit, tbs, sources };
            console.log("Firecrawl search payload:", payload);

            const resp = await axios.post(
                "https://api.firecrawl.dev/v2/search",
                payload,
                {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${envVariables?.FIRECRAWL_API_KEY}`,
                    },
                    timeout: 30000,
                }
            );

            if (!resp.data || !resp.data.success) {
                throw new Error("Firecrawl search failed: " + JSON.stringify(resp.data));
            }

            const results = [];

            if (Array.isArray(resp.data.data.news)) {
                resp.data.data.news.forEach((item) => {
                    results.push({
                        title: item.title,
                        url: item.url,
                    });
                });
            }

            if (Array.isArray(resp.data.data.web)) {
                resp.data.data.web.forEach((item) => {
                    results.push({
                        title: item.title,
                        url: item.url,
                    });
                });
            }

            return results;
        } catch (error) {
            console.error("firecrawlSearch error:", error.response?.data || error.message);
            throw error;
        }
    });
}

async function getArticles({
    query,
    freshness = "week", // can be "hour", "day", "week", "month"
    limit = 50,          // Firecrawl max = 100
    sources = ["web", "news"],
}) {
    if (!query) {
        throw new Error("Query is required");
    }
    if (!freshnessMap[freshness]) {
        throw new Error("Invalid freshness value");
    }
    if (limit <= 0 || limit > 100) {
        throw new Error("Limit must be between 1 and 100");
    }

    return firecrawlSearch({ query, freshness, limit, sources });
}

// Wrap with retry (5 retries, starting at 1s backoff)
export default wrapWithRetry(getArticles, 5, 1000);
