import { renamePromptDb } from "../../db/services/promptBuilder/renamePrompt.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function renamePrompt(req, res) {
    try {
        const { userId, promptId, newName } = req.body;
        if (!userId || !promptId || !newName) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "userId, promptId and newName are required.")
            );
        }

        const dbRes = await renamePromptDb({
            newName,
            promptId
        })


        if (!dbRes || !dbRes?.success) {
            return res.status(500).json(
                new apiError(500, "Internal Server Error", "Failed to rename the prompt.")
            );
        }

        return res.status(200).json(
            new apiResponse(200, dbRes.data, "Prompt renamed successfully.")
        )
    } catch (error) {
        console.error("Error in renamePrompt:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while renaming the prompt.")
        );
    }
}