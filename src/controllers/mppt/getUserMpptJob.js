import { apiError } from "../../services/rest/response/apiError.response.js";

export async function getUserMpptJob(req, res) {
    try {

        const { userId } = req.body;

        if (!userId || typeof userId !== "string") {
            return res.status(400).json(
                new apiError(400, "Invalid input", "userId is required and must be a string")
            );
        }




    } catch (error) {
        console.error("[MPPT][getUserMpptJob] Error:", error.message);
        return res.status(500).json(
            new apiError(500, "Failed to get user MPPT job", error.message)
        )
    }
}