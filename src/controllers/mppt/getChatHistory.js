import { getSessionidHistory } from "../../db/services/mppt/getSessionIdHistory.js";
import { getSessionFiles } from "../../db/services/mppt/getSessionFiles.js";
import { getUsersMpptFavoritesDb } from "../../db/services/mppt/getUserMpptFavorites.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getChatHistory(req, res) {
    try {

        const { sessionId } = req.params;
        const { userId } = req.query;

        if (!sessionId || typeof sessionId !== "string") {
            return res.status(400).json(
                new apiError(400, "Invalid input", "sessionId parameter is required and must be a string")
            );
        }

        const parallelTasks = [
            getSessionidHistory(sessionId),
            getSessionFiles(sessionId),
        ];
        if (userId && typeof userId === "string") {
            parallelTasks.push(getUsersMpptFavoritesDb(userId));
        }

        const results = await Promise.all(parallelTasks);
        const [data, files, favorites] = results;

        const isFavorited = favorites
            ? favorites.some((f) => f.sessionId === sessionId)
            : false;

        return res.status(200).json(
            new apiResponse(200, { chatHistory: data, files, isFavorited }, "Chat history retrieved successfully")
        );
    } catch (error) {
        console.error("[MPPT][getChatHistory] Error:", error.message);
        return res.status(500).json(
            new apiError(500, "Failed to get chat history", error.message)
        );
    }
}