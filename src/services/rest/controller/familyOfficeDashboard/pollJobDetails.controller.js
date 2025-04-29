import { getJobDetails } from "../../../../db/services/familyOffice/getJobDetails.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

export async function pollJobDetails(req, res) {
    try {
        const { jobId } = await req.body;
        if (!jobId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Job ID is required")
            );
        }

        const data = await getJobDetails(jobId);
        if (!data) {
            return res.status(404).json(
                new apiError(404, "Not Found", "Job not found")
            );
        }
        return res.status(200).json(
            new apiResponse(200, data, "Job details fetched successfully",)
        );
    } catch (error) {
        console.error("Error in pollJobDetails:", error);
        res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        )

    }
}