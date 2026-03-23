import { deletePromptDb } from "../../db/services/promptBuilder/deletePrompt.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function deletePrompt(req, res) {
    try {

        const { promptId, userId } = req.body;

        if (!promptId || !userId) {

            return res.status(400).json(
                new apiError(400, "Bad Request", "promptId and userId are required.")
            );
        }

        const dbRes = await deletePromptDb({
            userId,
            promptId
        });

        if (dbRes && dbRes.success) {
            return res.status(200).json(
                new apiResponse(200, "Prompt deleted successfully.", { success: true })
            );
        }

        return res.status(500).json(
            new apiError(500, "Internal Server Error", "Failed to delete the prompt.")
        );
        
    } catch (error) {

        console.error("Error in deletePrompt:", error);

        return res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while deleting the prompt : " + error?.message)
        );

    }
}