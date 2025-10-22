import Stripe from "stripe";  // ✅ CORRECT: Server-side Stripe
import envVariables from "../../../../envConfig.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";
import { createSubscription } from "../../../stripe/createSubscription.js";

export async function createCheckoutSession(req, res) {
    try {
        const { email, priceId, userId, mode } = req.body;

        // Validate request
        if (!email || !priceId) {
            return res
                .status(400)
                .json(new apiError(400, "Bad Request", "Email and Price ID are required"));
        }

        // ✅ CORRECT: Initialize Stripe for SERVER-SIDE
        const stripe = new Stripe(envVariables.STRIPE_SECRET_KEY, {
            apiVersion: "2024-06-20", // Use latest API version
        });

        // Create Checkout Session for recurring subscription
        const session = await createSubscription({
            mode: mode || "subscription",
            payment_method_types: ["card"],
            line_items: [
                {
                    price: priceId,
                    quantity: 1,
                },
            ],
            customer_email: email,
            allow_promotion_codes: true,
            billing_address_collection: "auto",
            phone_number_collection: { enabled: true },
            success_url: `${envVariables.FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${envVariables.FRONTEND_URL}/cancel`,
            metadata: {
                env: envVariables.NODE_ENV || "production",
                userId: userId || "unknown",
                plan: priceId,
                mode: mode || "subscription"
            },
            automatic_tax: { enabled: true },
        })
        // Respond with session URL for frontend redirect
        return res.status(200).json(
            new apiResponse(200, {
                success: true,
                message: "Checkout session created successfully",
                sessionId: session.id,
                url: session.url,
            }, "Create Checkout Session")
        );
    } catch (error) {
        console.error("Error in createCheckoutSession:", error);
        return res
            .status(500)
            .json(new apiError(500, "Internal Server Error", error.message));
    }
}