import { getUserApiKeys } from "../../db/services/mtrDevDashboard/getUserApiKeys.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

/**
 * Retrieves all API keys for the authenticated user
 * Returns API key metadata (name, preview, created date, call count)
 * Does NOT return actual API key values for security
 * @param {Request} req - Express request object (must have req.userId from middleware)
 * @param {Response} res - Express response object
 */
export async function mtrDevGetUserApiKeys(req, res) {
    try {
        const userId = req.userId;

        if (!userId) {
            return res.status(401).json(
                new apiError(401, "Unauthorized", "User ID not found in request")
            );
        }

        // Fetch all API keys for the user
        const apiKeys = await getUserApiKeys(userId);

        return res.status(200).json(
            new apiResponse(
                200,
                {
                    keys: apiKeys,
                    totalKeys: apiKeys.length
                },
                "API keys retrieved successfully"
            )
        );

    } catch (error) {
        console.error("Error in mtrDevGetUserApiKeys:", error);
        return res.status(500).json(
            new apiError(500, error?.message || "Failed to retrieve API keys")
        );
    }
}
