import { getSubscriptionByIdService } from "../../services/stripe/stripe.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getSubscriptionById(req, res) {
    try {
        const { subscriptionId } = req.params;

        if (!subscriptionId) {
            return res
                .status(400)
                .json(
                    new apiError(400, "Bad Request", "Subscription ID is required")
                );
        }

        const data = await getSubscriptionByIdService(subscriptionId);
        console.log("Subscription data fetched by ID:", data);
        return res.status(200).json(
            new apiResponse(200, data, "Subscription fetched successfully by ID.")
        );
    } catch (error) {

        console.error("Error in getSubscriptionById controller:", error);
        res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while fetching the subscription by ID")
        );


    }

}