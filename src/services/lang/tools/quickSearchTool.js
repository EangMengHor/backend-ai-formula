import { tool } from "@langchain/core/tools";
import { fetchUrlsMetadata } from "../../../getMetadataOfUrl.js";
import { sonarPro } from "../llmModels.js";
import { perplexityLLm } from "../llms.js";
import { currDateInStr } from "../prompts/arx_system_config.js";
import { quickSearchToolSchemaDefination } from "./toolSchemaDefination.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

export default function quickSearchTool(userContextObject) {
    if (userContextObject === undefined || userContextObject === null) {
        throw new Error("User context object is required for quick search tool.");
    }
    const quickSearchFn = userContextObject.wrapUserContext(async function (ctx, props) {
        try {
            const searchQuery = props.searchQuery;
            let citations = ctx.citations || [];
            ctx.socket.emitSearch();
            ctx.socket.emitLoadingStatus(`Searching For ${props.searchQuery}`);

            const perplexityLLM = await perplexityLLm(sonarPro).invoke([
                new SystemMessage(
                    `You are a helpful assistant. provide quick and accurate information from scientific data, academic research papers from trusted sources,dont use wrapper and 3rd party websites which have un reliable and old data. search for Tier 1 websites and sources. never use 3rd party and local sources`
                ),
                new HumanMessage(
                    `Here is the search query: Explicitly and strictly provide ${searchQuery} and give me 10-30 citations  |  current Date is(use if needed and dont provide past response if not mentioned) : ${currDateInStr()}, dont give me in accurate ,cached and old data.`
                ),
            ]);
            const citationMetadata = perplexityLLM.additional_kwargs.citations || [];
            const metaDatCit = await fetchUrlsMetadata(citationMetadata)
            citations = [
                ...ctx.citations,
                ...metaDatCit
            ]
            ctx.citations = citations;
            console.log("emitted search urls", citations)
            ctx.socket.emitSearchUrls(citations);
            ctx.socket.emitLoadingStatus(`Search Completed For ${searchQuery}`)
            ctx.cotSearchData = (ctx.cotSearchData || "") + perplexityLLM.content || "";
            return {
                searchResults: perplexityLLM.content,
                citations: citationMetadata.map(item => ({
                    citationsIndex: `[${citationMetadata.indexOf(item)}]`,
                    data: item,
                })),
            };
        } catch (error) {
            console.error("Error in quickSearchTool:", error);
            ctx.socket.emit("error", {
                message: "An error occurred during the quick search",
                isBreakage: true,
            });
            return { error: "Quick search failed", message: error.message };
        }
    })

    return tool(
        quickSearchFn,
        quickSearchToolSchemaDefination
    )
}