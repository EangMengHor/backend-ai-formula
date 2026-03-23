import crypto from "crypto";
import { storeNewDevApiKey } from "../../db/services/mtrDevDashboard/storeNewDevApiKey.js";
import { getDevUserCredits } from "../../db/services/mtrDevDashboard/getDevUserCredits.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

/**
 * Generates a new API key for MTR Developer
 * Validates that user has credits available
 * Creates cryptographically secure key with prefix "mtrdev_"
 * Accepts optional name for the API key
 * @param {Request} req - Express request object (must have req.userId from middleware)
 * @param {Response} res - Express response object
 */
export async function mtrDevGenerateApiKey(req, res) {
    try {
        const userId = req.userId;
        const { name } = req.body;

        if (!userId) {
            return res.status(401).json(
                new apiError(401, "Unauthorized", "User ID not found in request")
            );
        }

        // Check if user has credits available
        const userCredits = await getDevUserCredits(userId);

        if (userCredits <= 0) {
            return res.status(403).json(
                new apiError(
                    403,
                    "Insufficient Credits",
                    `You have ${userCredits} credits. You need at least 1 credit to generate an API key.`
                )
            );
        }

        // Generate cryptographically secure random bytes (256 bits of entropy)
        const randomBytes = crypto.randomBytes(32);

        // Convert to base64url (URL-safe, no padding)
        const randomPart = randomBytes
            .toString('base64')
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=/g, '');

        // Final key: mtrdev_<random>
        const key = `mtrdev_${randomPart}`;

        // Store the key in database with optional name
        const generatedKey = await storeNewDevApiKey(key, userId, name);

        if (!generatedKey) {
            return res.status(500).json(
                new apiError(500, "Database Error", "Failed to store API key")
            );
        }

        return res.status(200).json(
            new apiResponse(
                200,
                {
                    apiKey: generatedKey,
                    createdAt: new Date().toISOString(),
                    status: "active",
                    message: "Store this key securely. You won't be able to see it again."
                },
                "API key generated successfully"
            )
        );

    } catch (error) {
        console.error("Error in mtrDevGenerateApiKey:", error);
        return res.status(500).json(
            new apiError(500, error?.message || "Failed to generate API key")
        );
    }
}
