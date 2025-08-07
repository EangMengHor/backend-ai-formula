import FirecrawlApp from "@mendable/firecrawl-js";
import envVariables from "../src/envConfig.js";

async function getWebsiteCrawled(url, prompt) {
    try {
        console.log(`${envVariables.FIRECRAWL_API_KEY}`)
        const firecrawl = new FirecrawlApp({
            apiKey: `${envVariables.FIRECRAWL_API_KEY}`
        });
        const crawlResult = await firecrawl.scrapeUrl(url, {
            formats: ["json"],
            jsonOptions: {
                prompt: prompt
            }
        });
        return crawlResult.json || crawlResult; // Return the JSON data or the entire result if JSON is not available
    } catch (error) {
        console.error("Error in getWebsiteCrawled:", error);
        throw new Error("Failed to crawl the website");
    }
}

(
    async function main() {
        const url = "https://www.example.com";
        const prompt = "Extract all product names and prices from this page. if any";
        try {
            const crawledData = await getWebsiteCrawled(url, prompt);
            console.log("Crawled Data:", crawledData);
        } catch (error) {
            console.error("Error during crawling:", error.message);
        }
    }

)();