import { getAllJobs } from "../../db/services/trigger/getAllJob.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getAllJobData(req, res) {
    try {

        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json(
                new apiError(400, "Bad Request: userId is required")
            );
        }

        const data = await getAllJobs(userId);

        return res.status(200).json(
            new apiResponse(200, data, "Success")
        );

    } catch (error) {

        console.error("Error fetching all job data:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error")
        );

    }
}