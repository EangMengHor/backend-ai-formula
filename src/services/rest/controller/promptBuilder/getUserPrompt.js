import { getUserPrompt as getUserPromptAPI } from "../../../../db/services/promptBuilder/getUserPrompts.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

export async function getUserPrompt(req, res) {
    try {
        const { userId } = req.params;
        if (!userId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Missing required field: userId")
            );
        }

        const prompts = await getUserPromptAPI(userId);
        return res.status(200).json(
            new apiResponse(200, prompts, "Prompts retrieved successfully",)
        );
    } catch (error) {

        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        )

    }
}