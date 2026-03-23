import pLimit from "p-limit";
import { tavily } from "@tavily/core";
import envVariables from "../../src/config/envConfig.js";
import { currDateInStr } from "../../src/utils/fun.js";

export class tavilySearch {
    constructor({
        query = [],
        includeImages = false,
        topic = "general",
        concurrency = 5
    }) {
        this.searchQueries = query;
        this.includeImages = includeImages;
        this.topic = topic;
        this.concurrency = concurrency;
        this.client = tavily({ apiKey: envVariables.TAVILY_API_KEY });
    }


    async runSearch() {
        const limit = pLimit(this.concurrency);
        const results = await Promise.all(
            this.searchQueries.map(({ query, recommendedSites }) =>
                limit(async () => {
                    const options = {
                        maxResults: 10,
                        includeAnswer: "advanced",
                        searchDepth: "advanced",
                        includeImages: this.includeImages,
                        includeFavicon: true,
                        searchTopic: this.topic,
                    };
                    if (recommendedSites && recommendedSites.length > 0) {
                        options.includeDomains = recommendedSites;
                    }
                    return this.client.search(query + " Today", {
                        autoParameters: true,
                        includeAnswer: "advanced",
                        includeFavicon:true,
                        maxResults:10,
                    });
                })
            )
        );
        return results;
    }
}


async function testFinanceCrypto() {
    const searcher = new tavilySearch({
        query: [
            {
                query: "bitcoin price",
            }
        ],
        includeImages: true,
        topic: "finance",
    });

    try {
        const results = await searcher.runSearch();
        console.log(JSON.stringify(results, null, 2));
    } catch (err) {
        console.error("Test failed:", err);
    }
}

testFinanceCrypto();
