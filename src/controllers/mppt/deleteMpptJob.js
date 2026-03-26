import { deleteMpptSessionDb } from "../../db/services/mppt/deleteJob.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function deleteMpptJob(req, res) {
    try {
        const { sessionId, userId } = req.body;

        if (!sessionId || typeof sessionId !== "string") {
            return res.status(400).json(
                new apiError(400, "Invalid input", "sessionId is required and must be a string")
            );
        }
        if (!userId || typeof userId !== "string") {
            return res.status(400).json(
                new apiError(400, "Invalid input", "userId is required and must be a string")
            );
        }

        await deleteMpptSessionDb({ sessionId, userId });

        return res.status(200).json(
            new apiResponse(200, null, "Session deleted successfully")
        );
    } catch (error) {
        console.error("[MPPT][deleteMpptJob] Error:", error.message);
        return res.status(500).json(
            new apiError(500, "Failed to delete session", error.message)
        );
    }
}
