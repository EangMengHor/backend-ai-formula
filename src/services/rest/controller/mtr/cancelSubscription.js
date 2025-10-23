import { toggleActiveSubscription } from "../../../../db/services/MTR/toggleActiveSubscription.js";
import { cancelSubscriptionService } from "../../../stripe/stripe.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";
export async function cancelSubscription(req, res) {
    try {

        const { subscriptionId } = req.body;

        if (!subscriptionId) {
            return res
                .status(400)
                .json(
                    new apiError(400, "Bad Request", "Subscription ID is required")
                );
        }

        const cancel = await cancelSubscriptionService(subscriptionId);

        if (req.user.id) {
            await toggleActiveSubscription(req.user.id);
        }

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