import { getUserEmailJobs } from "../../db/services/emailOutreach/getUserEmailJobs.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getUserEmailJobsController(req, res) {
    try {

        const { userId } = req.params;
        if (!userId) {
            return res.status(400).json(
                new apiError(400, "Missing required field: userId")
            );
        }

        const data = await getUserEmailJobs(userId);

        if (!data) {
            return res.status(404).json(
                new apiError(404, "No email jobs found for the user")
            );
        }

        return res.status(200).json(
            new apiResponse(200, data, "Email jobs fetched successfully")
        );

    } catch (error) {
        return res.status(500).json(
            new apiError(500, "Internal server error " + error.message)
        );

    }
}