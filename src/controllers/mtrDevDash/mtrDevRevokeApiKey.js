import { deleteDevApiKey } from "../../db/services/mtrDevDashboard/deleteDevApiKey.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

/**
 * Revokes/Deletes an API key for MTR Developer
 * Validates key belongs to the user before deletion
 * @param {Request} req - Express request object (must have req.userId from middleware)
 * @param {Response} res - Express response object
 */
export async function mtrDevRevokeApiKey(req, res) {
    try {
        const userId = req.userId;
        const { keyId } = req.body;

        if (!userId) {
            return res.status(401).json(
                new apiError(401, "Unauthorized", "User ID not found in request")
            );
        }

        // Validate keyId
        if (!keyId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "API key ID is required in request body")
            );
        }

        if (typeof keyId !== 'number' && typeof keyId !== 'string') {
            return res.status(400).json(
                new apiError(400, "Bad Request", "API key ID must be a number or string")
            );
        }

        // Delete the API key
        const result = await deleteDevApiKey(keyId, userId);

        return res.status(200).json(
            new apiResponse(
                200,
                {
                    keyId: keyId,
                    status: "revoked",
                    revokedAt: new Date().toISOString()
                },
                "API key revoked successfully"
            )
        );

    } catch (error) {
        console.error("Error in mtrDevRevokeApiKey:", error);

        // Handle specific error messages
        if (error.message === "API key not found") {
            return res.status(404).json(
                new apiError(404, "Not Found", "API key not found")
            );
        }

        if (error.message.includes("Unauthorized")) {
            return res.status(403).json(
                new apiError(403, "Forbidden", error.message)
            );
        }

        return res.status(500).json(
            new apiError(500, error?.message || "Failed to revoke API key")
        );
    }
}
