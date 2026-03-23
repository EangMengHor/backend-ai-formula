import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { expandedSectionResponse } from "../../config/Schema.js";
import { CLAUDE_sonnat, GPT4_1, sonar } from "../../services/lang/llmModels.js";
import { anthropicLLm, openaiLLm, perplexityLLm } from "../../services/lang/llms.js";
import { currDateInStr } from "../../services/lang/prompts/arx_system_config.js";
import FireCrawlApp from '@mendable/firecrawl-js';
import envVariables from "../../config/envConfig.js";
import axios from "axios";
import pLimit from "p-limit";
import { updateLoadingStatus } from "../../db/services/personalKnowledge/updateLoadingStatus.db.js";
import { createVectorStoreScraperCitations } from "../../db/services/personalKnowledge/vectorStoreScraperCitations.db.js";

async function expandedQuery(query, numOfUrl = 10, prompt = "") {
    try {
        console.log("expandedQuery input:", query);
        const llm = perplexityLLm(sonar);
        const llmWithStructuredOutput = llm.withStructuredOutput(expandedSectionResponse);
        const requiredQueries = Math.ceil(numOfUrl / 20);
        let expandedQueries = [];
        let attempt = 0;
        let lastQuery = query;
        console.log("Required queries to expand:", prompt, query);
        while (expandedQueries.length < requiredQueries && attempt < requiredQueries * 2) {
            const expandedResult = await llmWithStructuredOutput.invoke([
                new SystemMessage(`user is trying to scrape the web so expand this query to be searched on internet for different sites.Return only the expanded query, no explanation or reasoning text. make the query short dont give large paragraph. Each query should be unique and target different authoritative sources.
                    
                    valid zod schema is this : z.object({
                        expandedSections: z
                            .array(z.string())
                            .describe(
                                "this are list of expanded sections that we need ,min 2 and max 10 and each must not be very small and 1 liner they must be group."
                            ),
                    });
                    so respond such that it matches the schema.

                    only give json data nothing else is needed as response , since your response will direclty be parsed to json
                    `),
                new HumanMessage(`You are tasked with expanding the user's web search query for maximum coverage, focusing on highly authoritative and recent sources. 
Strict execution rules:
1. The expanded queries **must retain and include all human-provided URLs or direct links verbatim**. This is mandatory for every expansion.
2. Do not use any query modifiers such as site:, inurl:, intitle:, etc. rather just mention the link or url directly in query.
3. You **must not repeat** any query that already appears in the following list of past expanded queries: [${expandedQueries.join(", ")}].
4. Ensure each expansion is meaningfully distinct from others—vary angles, keywords, phrasing, and subtopics while staying faithful to the original intent.
5. Expansion must not hallucinate links. Only reuse links present in the user's prompt or original query.
6. Prioritize formulations that would trigger retrieval of official documentation, changelogs, integration guides, or developer commentary from reliable sources.

Current date: ${currDateInStr()}.
This is expansion attempt ${attempt + 1}.
instructions:
this are instructions that i as user gave you to follow:
1. i noticed that sometime you hellucinate on giving the expanded query, i intent to get the data of topic X (e.g. finance) and you start scrapping the data on how to create vector store etc.
- this is not what i want, i want exact expanded query that is related to topic that i gave below. 
you need to be intelligent enough to understand exact topic that i am giving you and expand that query to be searched on internet.
--- 
Original user query (including any embedded URLs): ${prompt}.`)
            ]);
            const newQueries = Array.isArray(expandedResult.expandedSections)
                ? expandedResult.expandedSections
                : [expandedResult.expandedSections];
            // Filter out duplicates
            for (const nq of newQueries) {
                if (nq && !expandedQueries.includes(nq)) {
                    expandedQueries.push(nq);
                }
            }
            lastQuery = newQueries[newQueries.length - 1] || lastQuery;
            attempt++;
        }
        // Limit to requiredQueries
        expandedQueries = expandedQueries.slice(0, requiredQueries);
        console.log("expandedQuery output:", expandedQueries);
        return expandedQueries;
    } catch (error) {
        console.error("expandedQuery error:", error);
        throw new Error("Failed to expand query");
    }
}

export async function fireCrawlScrapper(query, jobId, prompt) {
    try {
        console.log("fireCrawlScrapper input:", { query, jobId });
        const app = new FireCrawlApp({ apiKey: envVariables.FIRECRAWL_API_KEY });
        const searchResult = await app.search(
            query,
            {
                limit: 20,
                scrapeOptions: {
                    formats: ["markdown"]
                }
            }
        );
        console.log("fireCrawlScrapper searchResult:", searchResult);
        const safeCitations = Array.isArray(searchResult.data)
            ? searchResult.data
            : [];
        if (searchResult.success) {
            console.log("fireCrawlScrapper safeCitations:", safeCitations);
            return safeCitations;
        } else {
            console.warn("fireCrawlScrapper searchResult not successful");
            return [];
        }
    } catch (error) {
        console.error("fireCrawlScrapper error:", error);
        return [];
    }
}

/**
 * Scrapes web data, stores citations, and vectorizes content for a given query.
 * @param {Object} params
 * @param {string} params.jobId
 * @param {string} params.collectionId
 * @param {string} params.query
 * @returns {Promise<Object>} Summary of scraping and vectorization results.
 */
export async function vectorStoreScrapperFC({ jobId, collectionId, query, numOfUrl, prompt }) {
    try {
        // TODO: Replace console.log with a proper logger
        console.log("vectorStoreScrapperFC input:", { jobId, collectionId, query });
        await updateLoadingStatus(jobId, "expanding query");
        const expandedQueries = await expandedQuery(query, numOfUrl, prompt);

        await updateLoadingStatus(jobId, "scraping data");
        const scrapePromises = expandedQueries.map((q, idx) =>
            fireCrawlScrapper(q, `${jobId}-Q${idx + 1}`, prompt)
                .then(result => {
                    console.log(`Scrape result for query "${q}":`, result);
                    return { query: q, result };
                })
                .catch(error => {
                    console.error(`Scrape error for query "${q}":`, error);
                    return { query: q, result: [], error };
                })
        );

        const scrapeResults = await Promise.all(scrapePromises);
        console.log("All scrapeResults:", scrapeResults);

        // Store each batch of citations in DB
        for (const scrape of scrapeResults) {
            if (Array.isArray(scrape.result) && scrape.result.length > 0) {
                console.log(`Storing ${scrape.result.length} citations for query: ${scrape.query}`);
                await createVectorStoreScraperCitations(jobId, scrape.result);
            }
        }

        // Prepare all citations for vectorization (flatten with flatMap)
        const allCitations = scrapeResults.flatMap(scrape =>
            Array.isArray(scrape.result) ? scrape.result : []
        );
        console.log("All citations to vectorize:", allCitations.length);

        // Use p-limit for parallel vectorization calls
        // TODO: Make concurrency limit configurable
        const limit = pLimit(5);
        let completed = 0;
        const total = allCitations.length;

        const vectorizeTasks = allCitations.map((citation, idx) =>
            limit(async () => {
                const payload = {
                    data: citation.markdown || "",
                    metadata: {
                        url: citation.url || "",
                        jobId,
                        title: citation.title || "",
                        description: citation.description || ""
                    },
                    collectionId
                };
                console.log(`${JSON.stringify(payload, null, 2)} - ${idx + 1}/${total}`);
                try {
                    console.log(`Vectorizing citation ${idx + 1}/${total}:`, payload.metadata.url);
                    const vectorizeResponse = await axios.post(
                        "https://backend.jamesscott.tech/webhook/store-scrapped-web-into-vdb",
                        payload
                    );
                    completed++;
                    await updateLoadingStatus(jobId, `${completed}/${total} sites done`);
                    console.log(`Vectorization success for: ${payload.metadata.url}`, vectorizeResponse.status);
                    return {
                        url: payload.metadata.url,
                        status: vectorizeResponse.status,
                        data: vectorizeResponse.data
                    };
                } catch (err) {
                    completed++;
                    await updateLoadingStatus(jobId, `${completed}/${total} sites done`);
                    // Enhanced error logging
                    if (err.response) {
                        console.error(
                            `Vectorization error for: ${payload.metadata.url}`,
                            {
                                status: err.response.status,
                                statusText: err.response.statusText,
                                data: err.response.data
                            }
                        );
                    } else {
                        console.error(`Vectorization error for: ${payload.metadata.url}`, err);
                    }
                    return {
                        url: payload.metadata.url,
                        error: err.message,
                        response: err.response ? {
                            status: err.response.status,
                            statusText: err.response.statusText,
                            data: err.response.data
                        } : undefined
                    };
                }
            })
        );

        const vectorizeResponses = await Promise.all(vectorizeTasks);
        console.log("All vectorizeResponses:", vectorizeResponses);

        await updateLoadingStatus(jobId, "done");

        // Return a summary object instead of nothing
        return {
            scrapeResults,
            vectorizeResponses,
            totalCitations: allCitations.length,
            jobId,
            collectionId
        };

        // Removed unused wait
        // const wait = new Promise(resolve => setTimeout(resolve, 100000));

    } catch (error) {
        await updateLoadingStatus(jobId, "error");
        // TODO: Add more context to error logs
        console.error("vectorStoreScrapperFC error:", error.message);
        throw error;
    }
}