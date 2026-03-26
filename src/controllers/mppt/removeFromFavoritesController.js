import { removeFromFavoritesDb } from "../../db/services/mppt/removeFromFavorites.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function removeFromFavoritesController(req, res) {
    try {
        const { userId, sessionId } = req.body;

        if (!userId || typeof userId !== "string") {
            return res.status(400).json(
                new apiError(400, "Invalid input", "userId is required and must be a string")
            );
        }
        if (!sessionId || typeof sessionId !== "string") {
            return res.status(400).json(
                new apiError(400, "Invalid input", "sessionId is required and must be a string")
            );
        }

        const data = await removeFromFavoritesDb({ userId, sessionId });
        return res.status(200).json(
            new apiResponse(200, data, "Removed from favorites successfully")
        );
    } catch (error) {
        console.error("[MPPT][removeFromFavoritesController] Error:", error.message);
        return res.status(500).json(
            new apiError(500, "Failed to remove from favorites", error.message)
        );
    }
}
