import { getPromptByIdDb } from "../../db/services/promptBuilder/getPromptById.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getPromptById(req, res) {
    try {
        const { id } = req.body;
        const userId = req.user.id;
        if (!userId) {
            return res.status(400).json(
                new apiError(400, "Bad Request: 'userId' is required")
            );
        }
        if (!id) {
            return res.status(400).json(
                new apiError(400, "Bad Request: 'id' is required")
            );
        }
        const prompt = await getPromptByIdDb(id);
        return res.status(200).json(
            new apiResponse(200, prompt, "Prompt fetched successfully")
        );
    } catch (error) {
        console.error("Error in getPromptById:", error?.message);
        return res.status(500).json(
            new apiError(500, "Internal Server Error")
        );
    }
}