import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { autonameGenSchema } from "../../config/Schema.js";
import { GPT4_1, GPT4o_mini } from "../../services/lang/llmModels.js";
import { openaiLLm } from "../../services/lang/llms.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { apiError } from "../../services/rest/response/apiError.response.js";

export async function autonameGen(req, res) {
    try {
        const { content } = req.body;
        if (!content || typeof content !== 'string') {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Content is required and must be a string")
            );
        }
        const llm = openaiLLm(GPT4_1)
        const llmWithStructuredResponse = llm.withStructuredOutput(autonameGenSchema)
        const response = await llmWithStructuredResponse.invoke([
            new SystemMessage(`you will be given piece of content and you have to generate file name of that content in structures response`),
            new HumanMessage(`Here is Content: ${content} , generate a file name for this content, no file extention ,just name`)
        ])
        if (response && response.filename) {
            return res.status(200).json(
                new apiResponse(200, { filename: response.filename }, "Auto name generated successfully")
            );
        }
        return res.status(400).json(
            new apiError(400, "Bad Request", "Failed to generate auto name")
        );


    } catch (error) {

        console.error("Error in autonameGen:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", "Failed to generate auto name")
        );

    }
}