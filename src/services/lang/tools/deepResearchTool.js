import { tool } from "@langchain/core/tools";
import { fetchUrlsMetadata } from "../../../utils/getMetadataOfUrl.js";
import { deepResearch } from "../llmModels.js";
import { perplexityLLm } from "../llms.js";
import { currDateInStr } from "../prompts/arx_system_config.js";
import { deepResearchToolSchemaDefination } from "./toolSchemaDefination.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
export default function deepResearchTool(userContextObject) {
    if (userContextObject === undefined || userContextObject === null) {
        throw new Error("User context object is required for deep research tool.");
    }

    const deepResearchFn = userContextObject.wrapUserContext(
        async function (ctx, props) {

            const searchQuery = props.searchQuery;
            const socket = ctx.socket;
            let citations = ctx.citations || [];
            socket.emitSearch();
            socket.emitLoadingStatus(`Doing Deep Research For ${searchQuery}`);

            const perplexityLLM = await perplexityLLm(deepResearch).invoke([
                new SystemMessage(
                    "You are a helpful assistant. provide quick and accurate information from scientific data, academic research papers from trusted sources. dont use wrapper and 3rd party websites which have un reliable and old data. search for Tier 1 websites and sources. never use 3rd party and local sources"
                ),
                new HumanMessage(
                    `Here is the search query: ${searchQuery} |  current Date is(use if needed and dont provide past response if not mentioned) : ${currDateInStr()}`
                ),
            ]);

            const citationMetadata = perplexityLLM.additional_kwargs.citations || [];
            const metaDatCit = await fetchUrlsMetadata(citationMetadata)
            citations = [
                ...citations,
                ...metaDatCit
            ]
            ctx.citations = citations
            socket.emitSearchUrls(citations);

            console.log("emitted search urls", citations)
            socket.emitLoadingStatus(`Deep Research Completed For ${searchQuery}`)

            return {
                searchResults: perplexityLLM.content,
                citations: citationMetadata.map(item => ({
                    citationsIndex: `[${citationMetadata.indexOf(item) + 1}]`,
                    data: item,
                })),
            };
        }
    )

    return tool(
        deepResearchFn,
        deepResearchToolSchemaDefination
    )

}