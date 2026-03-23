import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { sonarPro } from "../../services/lang/llmModels.js";
import { perplexityLLm } from "../../services/lang/llms.js";
import { currDateInStr } from "../../utils/fun.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function searchInternet(req, res) {

    try {

        const { query } = req.body;

        if (!query || typeof query !== "string" || query.trim() === "") {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Query is required and must be a non-empty string")
            );
        }

        const perplexityLLM = await perplexityLLm(sonarPro).invoke([
            new SystemMessage(
                `You are a helpful assistant. provide quick and accurate information from scientific data, academic research papers from trusted sources,dont use wrapper and 3rd party websites which have un reliable and old data. search for Tier 1 websites and sources. never use 3rd party and local sources`
            ),
            new HumanMessage(
                `Here is the search query: Explicitly and strictly provide ${query} and give me 10-30 citations  |  current Date is(use if needed and dont provide past response if not mentioned) : ${currDateInStr()}, dont give me inaccurate ,cached and old data. just give me all data driven fast answer dont give me any intro or complete sentence just put the data in (ex. for query "tesla stock price" you can return "Tesla stock price is $X as of today ....")  speed of completing response matters`
            ),
        ]);
        const citationMetadata = perplexityLLM.additional_kwargs.citations || [];

        return res.status(200).json(
            new apiResponse(200, {
                searchResults: perplexityLLM.content + `${JSON.stringify(citationMetadata.map((item, index) => ({
                    citationsIndex: `[${index + 1}]`,
                    data: item,
                })))}`,
            }, "Search results retrieved successfully")
        );
    } catch (error) {
        console.error("Error in searchInternet:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", "Failed to search the internet")
        );
    }

}