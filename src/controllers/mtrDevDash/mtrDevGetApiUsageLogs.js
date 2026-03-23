import { getDeveloperApiUsageLogs } from "../../db/services/MTR/developerApi/getDeveloperApiUsageLogs.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

/**
 * Retrieves API usage logs for the authenticated MTR Developer
 * Includes details about all API calls made, including endpoint, credits used, and timestamp
 * @param {Request} req - Express request object (must have req.userId from middleware)
 * @param {Response} res - Express response object
 */
export async function mtrDevGetApiUsageLogs(req, res) {
    try {
        const developerId = req.userId;

        if (!developerId) {
            return res.status(401).json(
                new apiError(401, "Unauthorized", "Developer ID not found in request")
            );
        }

        // Fetch API usage logs for the developer
        const usageLogs = await getDeveloperApiUsageLogs(developerId);

        return res.status(200).json(
            new apiResponse(
                200,
                {
                    logs: usageLogs,
                    totalApiCalls: usageLogs.length,
                    timestamp: new Date().toISOString()
                },
                "API usage logs retrieved successfully"
            )
        );

    } catch (error) {
        console.error("Error in mtrDevGetApiUsageLogs:", error);
        return res.status(500).json(
            new apiError(500, error?.message || "Failed to retrieve API usage logs")
        );
    }
}
