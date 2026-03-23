import { getTriggerJobDataById } from "../../db/services/trigger/getTriggerJobDataById.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getTriggerJobDataByIdCore(req, res) {
    try {

        const { triggerId } = req.params;

        if (!triggerId) {
            return res.status(400).json(
                new apiError(400, "Bad Request: triggerId is required")
            );
        }

        const data = await getTriggerJobDataById(parseInt(triggerId));

        return res.status(200).json(
            new apiResponse(200, data || [], "Trigger job data fetched successfully")
        );

    } catch (error) {

        console.error("Error fetching trigger job data by ID:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error")
        );
    }
}