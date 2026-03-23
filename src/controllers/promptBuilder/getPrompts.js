import { getPromptDb } from "../../db/services/promptBuilder/getPrompt.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getPrompts(req, res) {
    try {

        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json(
                new apiError(400, "Bad Request: 'userId' is required")
            );
        }

        const prompts = await getPromptDb({ userId });
        return res.status(200).json(
            new apiResponse(200, prompts, "Prompts fetched successfully")
        );

    } catch (error) {

        console.error("Error in getPrompts:", error?.message);
        return res.status(500).json(
            new apiError(500, "Internal Server Error")
        );

    }
}