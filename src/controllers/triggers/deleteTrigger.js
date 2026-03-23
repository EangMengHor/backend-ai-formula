import { deleteTriggerService } from "../../db/services/trigger/deleteTriggerService.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function deleteTrigger(req, res) {
    try {
        const { triggerId } = req.body;
        if (!triggerId) {
            return res.status(400).json(
                new apiError(400, "Bad Request: triggerId is required")
            );
        }

        // Call the service to delete the trigger
        const result = await deleteTriggerService(parseInt(triggerId));

        return res.status(200).json(
            new apiResponse(200, null, "Trigger deleted successfully")
        );

    } catch (error) {

        console.error("Error deleting trigger:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error")
        );

    }
}