import { getDeveloperPaymentLogs } from "../../db/services/MTR/developerApi/getDeveloperPaymentLogs.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

/**
 * Retrieves payment logs for the authenticated MTR Developer
 * Includes transaction history for all payment activities
 * @param {Request} req - Express request object (must have req.userId from middleware)
 * @param {Response} res - Express response object
 */
export async function mtrDevGetPaymentLogs(req, res) {
    try {
        const developerId = req.userId;

        if (!developerId) {
            return res.status(401).json(
                new apiError(401, "Unauthorized", "Developer ID not found in request")
            );
        }

        // Fetch payment logs for the developer
        const paymentLogs = await getDeveloperPaymentLogs(developerId);

        return res.status(200).json(
            new apiResponse(
                200,
                {
                    logs: paymentLogs,
                    totalTransactions: paymentLogs.length,
                    timestamp: new Date().toISOString()
                },
                "Payment logs retrieved successfully"
            )
        );

    } catch (error) {
        console.error("Error in mtrDevGetPaymentLogs:", error);
        return res.status(500).json(
            new apiError(500, error?.message || "Failed to retrieve payment logs")
        );
    }
}
