import FirecrawlApp from "@mendable/firecrawl-js";
import envVariables from "../../../config/envConfig.js";
import { storeUrlScraper } from "../../../db/services/urlScraper/storeUrlScraper.js";
import { anthropicLLm, openaiLLm } from "../llms.js";
import { CLAUDE_sonnat, GPT4_1 } from "../llmModels.js";
import { expandSchema } from "../../../config/Schema.js";
import { tool } from "@langchain/core/tools";
import { urlScraperToolSchemaDefination } from "./toolSchemaDefination.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { currDateInStr } from "../prompts/arx_system_config.js";

export default function UrlScraperTool(userContextObject) {
    if (!userContextObject || !userContextObject.wrapUserContext) {
        throw new Error("UrlScraperTool is not available in the user context.");
    }

    const UrlScraperToolFn = userContextObject.wrapUserContext(
        async function (ctx, props) {
            const socket = ctx.socket;
            const { numOfUrls, name } = props || {};

            console.log("UrlScraperTool called with props:", props); // <-- Added for testing

            socket.emitKnowledge();
            socket.emitLoadingStatus(`Scraping URLs for ${name}`);

            const fireCrawlClient = new FirecrawlApp({
                apiKey: envVariables.FIRECRAWL_API_KEY
            })
            let jobid = null
            try {
                if (numOfUrls > 100) {
                    console.log("Expanding query because numOfUrls > 100"); // <-- Added for testing
                    const llm = anthropicLLm(CLAUDE_sonnat);
                    const llmWithStructuredOutput = llm.withStructuredOutput(expandSchema(numOfUrls / 100));
                    const expandedQuery = await llmWithStructuredOutput.invoke([
                        new SystemMessage(`user is trying to scrape the web so expand this query to be searched on internet for different sites Return only the expanded query, no explanation or reasoning text..`),
                        new HumanMessage(`Expand this query for web search: "${name}". Focus on authoritative and recent sources.do not lose context of original query just expand it such way that it target different side but same context. (means if i am asking for example "white papers" then every query expanded must request for that.) Current Date: ${currDateInStr()}`),
                    ]);

                    console.log("Expanded query result:", expandedQuery); // <-- Added for testing

                    let expandedQueries = expandedQuery.expandedQueries;
                    let allResults = [];
                    let uniqueByUrl = {};
                    let attempts = 0;
                    const maxAttempts = 5;

                    while (allResults.length < numOfUrls && attempts < maxAttempts) {
                        const needed = numOfUrls - allResults.length;
                        // If not first attempt, try to expand queries further or retry
                        let queriesToRun = expandedQueries;
                        if (attempts > 0) {
                            // Optionally, modify queries to get more results (e.g., add "latest", "different", etc.)
                            queriesToRun = expandedQueries.map(q => q + ` ${attempts}`);
                        }
                        const searchResults = await Promise.allSettled(
                            queriesToRun.map(q => fireCrawlClient.search(q, { limit: needed > 100 ? 100 : needed }))
                        );
                        console.log("Search results from expanded queries:", searchResults); // <-- Added for testing

                        const newResults = searchResults
                            .filter(r => r.status === "fulfilled" && r.value.success)
                            .flatMap(r => r.value.data);

                        // Deduplicate by URL
                        newResults.forEach(item => {
                            if (!uniqueByUrl[item.url]) {
                                uniqueByUrl[item.url] = item;
                            }
                        });

                        allResults = Object.values(uniqueByUrl);
                        console.log(`After attempt ${attempts + 1}, total unique results:`, allResults.length);

                        if (newResults.length === 0) {
                            // No new results, break to avoid infinite loop
                            break;
                        }
                        attempts++;
                    }

                    console.log("All results:", allResults);

                    jobid = await storeUrlScraper(allResults);
                    console.log("Stored jobid:", jobid); // <-- Added for testing
                }
                else {
                    console.log("Simple search because numOfUrls <= 100"); // <-- Added for testing

                    const data = await fireCrawlClient.search(
                        name,
                        {
                            limit: numOfUrls
                        }
                    );

                    console.log("Firecrawl search data:", data); // <-- Added for testing

                    if (!data.success) {
                        return { error: data.error }
                    }

                    jobid = await storeUrlScraper(data.data)
                    console.log("Stored jobid:", jobid); // <-- Added for testing
                }

                return {
                    success: true,
                    presentation: `present the response as mention here! exact that format`,
                    format: `<urlScraper> <jobid>${jobid}</jobid> <name>give this a name</name> <numOfUrls>${numOfUrls}</numOfUrls> </urlScraper>`,
                }
            } catch (error) {
                console.error("Error in UrlScraperTool:", error);
                socket.emit("error", {
                    message: "An error occurred during URL scraping",
                    isBreakage: true,
                });
                return { error: "URL scraping failed", message: error.message };
            }
        }
    )

    return tool(
        UrlScraperToolFn,
        urlScraperToolSchemaDefination
    )
}