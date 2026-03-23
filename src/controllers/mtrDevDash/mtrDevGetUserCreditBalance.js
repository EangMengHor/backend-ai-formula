import { getDevUserCredits } from "../../db/services/mtrDevDashboard/getDevUserCredits.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

/**
 * Retrieves the current credit balance for the authenticated MTR Developer user
 * @param {Request} req - Express request object (must have req.userId from middleware)
 * @param {Response} res - Express response object
 */
export async function mtrDevGetUserCreditBalance(req, res) {
    try {
        const userId = req.userId;

        if (!userId) {
            return res.status(401).json(
                new apiError(401, "Unauthorized", "User ID not found in request")
            );
        }

        // Fetch user credit balance
        const credits = await getDevUserCredits(userId);

        return res.status(200).json(
            new apiResponse(
                200,
                {
                    userId: userId,
                    credits: credits,
                    formattedCredits: `${credits.toLocaleString()} credits`,
                    timestamp: new Date().toISOString()
                },
                "Credit balance retrieved successfully"
            )
        );

    } catch (error) {
        console.error("Error in mtrDevGetUserCreditBalance:", error);
        return res.status(500).json(
            new apiError(500, error?.message || "Failed to retrieve credit balance")
        );
    }
}
