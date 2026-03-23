import FirecrawlApp from "@mendable/firecrawl-js";
import envVariables from "../../../config/envConfig.js";
import { wrapWithRetry } from "../../../utils/utils.js";
import { tool } from "@langchain/core/tools";
import { crawlOrScrapeWholePageToolSchemaDefination } from "./toolSchemaDefination.js";

async function getWebsiteCrawled(url, prompt) {
    try {
        console.log(`${envVariables.FIRECRAWL_API_KEY} is being used to crawl the website.`, url, prompt);

        const firecrawl = new FirecrawlApp({
            apiKey: `${envVariables.FIRECRAWL_API_KEY}`
        });
        const crawlResult = await firecrawl.scrapeUrl(url, {
            formats: ["json"],
            jsonOptions: {
                prompt: prompt + "only show data if it is available in the page, if not then return clear message on the condition , never given empty response.,  give data driven and short answer.",
            },
            timeout: 60 * 1000, // 60 seconds timeout
        });
        return crawlResult.json || crawlResult; // Return the JSON data or the entire result if JSON is not available
    } catch (error) {
        console.error("Error in getWebsiteCrawled:", error);
        throw new Error("Failed to crawl the website");
    }
}

export default function crawlWebPage(userContextObject) {
    const crawlPageFn = userContextObject.wrapUserContext(
        wrapWithRetry(async function (ctx, props) {
            try {
                 ctx.socket.emitCrawlPageStatus(props.url);
                await ctx.socket.emitLoadingStatus(`Crawling ${props.url}`);
                if (props.url === undefined || props.dataRequirement === null) {
                    throw new Error("URL or data requirement is required for crawling");
                }
                const crawlWithRetry = wrapWithRetry(getWebsiteCrawled, 5, 2000);
                const crawledData = await crawlWithRetry(props.url, props.dataRequirement);

                console.log("Crawled Data:", crawledData);
                if (!crawledData || Object.keys(crawledData).length === 0) {
                    ctx.socket.emit("error", {
                        message: "No data found on the page",
                        isBreakage: true,
                    });
                    return { error: "Crawl failed", message: "No data found on the page" };
                }
                ctx.socket.emitLoadingStatus(`Crawl Completed For ${props.url}`);
                return {
                    crawledData: crawledData,
                    message: "Crawl completed successfully",
                };
            } catch (error) {
                console.error("Error in crawlWebPage:", error);

                return { error: "Crawl failed", message: error.message };
            }
        }, 5, 2000))
    return tool(
        crawlPageFn,
        crawlOrScrapeWholePageToolSchemaDefination
    )
}