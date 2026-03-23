import axios from "axios";
import Bottleneck from "bottleneck";
import envVariables from "../../config/envConfig.js";

// Firecrawl Growth plan: 5000 req/min (~83/sec)
const firecrawlLimiter = new Bottleneck({
    minTime: 13, // ≈ 1000ms / 80 ≈ 12.5 → ~80/sec max
    reservoir: 5000, // cap to 5000 per minute
    reservoirRefreshAmount: 5000,
    reservoirRefreshInterval: 60 * 1000,
});

async function getAuthorName({ url }) {
    console.log(url, "getAuthorName called");

    return firecrawlLimiter.schedule(async () => {
        try {
            const { data } = await axios.post(
                "https://api.firecrawl.dev/v2/scrape",
                {
                    url,
                    onlyMainContent: true,
                    maxAge: 172800000, // 2 days
                    parsers: ["pdf"],
                    formats: [
                        "markdown",
                        {
                            type: "json",
                            schema: {
                                type: "object",
                                required: [],
                                properties: {
                                    accurate_author_name_or_names_if_multiple: {
                                        type: "array",
                                        items: {
                                            type: "object",
                                            required: [],
                                            properties: {},
                                        },
                                    },
                                    publication_date_in_ISO_8601_timestamp: {
                                        type: "string",
                                    },
                                },
                            },
                        },
                    ],
                },
                {
                    headers: {
                        Authorization: `Bearer ${envVariables.FIRECRAWL_API_KEY}`,
                        "Content-Type": "application/json",
                        Accept: "application/json",
                    },
                    timeout: 30_000,
                }
            );

            console.log("getAuthorName result:", data);

            const authorNames =
                data?.data?.json?.accurate_author_name_or_names_if_multiple;
            if (!authorNames || !Array.isArray(authorNames) || authorNames.length === 0) {
                console.log("No author names found");
                return null;
            }

            return {
                publishedTime:
                    data?.data?.metadata?.publishedTime ??
                    data?.data?.json?.publication_date_in_ISO_8601_timestamp ??
                    null,
                articleContent: data?.data?.markdown || null,
                author: authorNames,
                url,
            };
        } catch (error) {
            if (error.code === "ECONNABORTED") {
                console.error("Error in getAuthorName: Request timed out", url);
            } else {
                console.error(
                    "Error in getAuthorName:",
                    error.response?.data || error.message,
                    url
                );
            }
            throw error;
        }
    });
}

export default getAuthorName;
