import { getDbAmendmentJob } from "../../db/services/MTR/getDbAmendmentJob.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getAmendmentJob(req, res) {
    try {
        const { sessionId } = await req.body;
        if (!sessionId) {
            return res.status(400).json(
                new apiError(400, "Bad Request: Missing sessionId")
            );
        }

        const amendmentData = await getDbAmendmentJob(sessionId)
        if (!amendmentData) {
            return res.status(404).json(
                new apiError(404, "Not Found: Amendment job not found")
            );
        }

        return res.status(200).json(
            new apiResponse(200, amendmentData, "")
        );
    } catch (error) {

        console.error("Error occurred while getting amendment job:", error);
        res.status(500).json(
            new apiError(500, "Internal Server Error")
        );
    }
}