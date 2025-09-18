import { storePrompt } from "../../../../db/services/promptBuilder/storePrompt.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

export async function savePrompt(req, res) {
    try {
        const { prompt, jsonData, userId, name } = req.body;
        if (!prompt || !jsonData || !userId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Missing required fields: prompt, jsonData, userId")
            );
        }
        const savedPrompt = await storePrompt({ prompt, jsonData, userId, name });
        return res.status(200).json(
            new apiResponse(200, "Prompt saved successfully", savedPrompt)
        );
    } catch (error) {

        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        )

    }
}