import { getUserPayments } from "../../db/services/MTR/getUserPayments.js";
import { toggleActiveSubscription } from "../../db/services/MTR/toggleActiveSubscription.js";
import { cancelSubscriptionService } from "../../services/stripe/stripe.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
export async function cancelSubscription(req, res) {
    try {
        const userId = req.user.id;

        if (!userId) {
            return res
                .status(400)
                .json(
                    new apiError(400, "Bad Request", "Subscription ID is required")
                );
        }


        const payment = await getUserPayments(userId);

        const subscriptionId = payment.length > 0 ? payment.filter(p => p.isAdditionalCredits === false && p.subscriptionId?.startsWith("sub_"))[0]?.subscriptionId : null;

        if (!subscriptionId) {
            return res
                .status(400)
                .json(
                    new apiError(400, "Bad Request", "No active subscription found for the user")
                );
        }

        const cancel = await cancelSubscriptionService(subscriptionId);

        return res.status(200).json(
            new apiResponse(200, {
                success: true,
                message: "Subscription cancelled successfully",
                cancel: cancel,
            }, "Cancel Subscription")
        );
    } catch (error) {

        console.error("Error in cancelSubscription controller:", error);
        res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while cancelling the subscription")
        );

    }
}