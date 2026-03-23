import { getSubscriptionBySessionIdService } from "../../services/stripe/stripe.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

/**
 * Retrieves subscription/payment information by Stripe session ID
 * Used for verifying purchases and credit transactions
 * @param {Request} req - Express request object
 * @param {Response} res - Express response object
 */
export async function mtrDevGetSubscriptionBySessionId(req, res) {
    try {
        const { sessionId } = req.body;

        if (!sessionId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "sessionId is required in request body")
            );
        }

        // Fetch subscription details from Stripe using mtr-dev account
        const subscriptionData = await getSubscriptionBySessionIdService(sessionId, "mtr-dev");

        return res.status(200).json(
            new apiResponse(
                200,
                {
                    ...subscriptionData,
                    sessionId: sessionId
                },
                "Subscription data retrieved successfully"
            )
        );

    } catch (error) {
        console.error("Error in mtrDevGetSubscriptionBySessionId:", error);
        return res.status(500).json(
            new apiError(500, error?.message || "Failed to retrieve subscription data")
        );
    }
}
