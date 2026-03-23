import { getUserJobsDb } from "../../db/services/mppt/getUserJobs.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getUserJobs(req, res) {
    try {

        const { userId } = req.body;

        if (!userId || typeof userId !== "string") {
            return res.status(400).json(
                new apiError(400, "Invalid input", "userId is required and must be a string")
            );
        }

        const jobs = await getUserJobsDb(userId);
        return res.status(200).json(
            new apiResponse(200, jobs || [], "User MPPT jobs retrieved successfully")
        )
    } catch (error) {
        console.error("[MPPT][getUserJobs] Error:", error.message);
        return res.status(500).json(
            new apiError(500, "Failed to get user MPPT jobs", error.message)
        )
    }
}