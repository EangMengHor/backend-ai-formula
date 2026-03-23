import { getSessionidHistory } from "../../db/services/mppt/getSessionIdHistory.js";
import { getSessionFiles } from "../../db/services/mppt/getSessionFiles.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getChatHistory(req, res) {
    try {

        const { sessionId } = req.params;

        if (!sessionId || typeof sessionId !== "string") {
            return res.status(400).json(
                new apiError(400, "Invalid input", "sessionId parameter is required and must be a string")
            );
        }

        const [data, files] = await Promise.all([
            getSessionidHistory(sessionId),
            getSessionFiles(sessionId)
        ]);

        return res.status(200).json(
            new apiResponse(200, { chatHistory: data, files }, "Chat history retrieved successfully")
        );
    } catch (error) {
        console.error("[MPPT][getChatHistory] Error:", error.message);
        return res.status(500).json(
            new apiError(500, "Failed to get chat history", error.message)
        )
    }
}