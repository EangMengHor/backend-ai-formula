import { createSubscription } from "../../services/stripe/stripe.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import envVariables from "../../config/envConfig.js";

// Credit packages and their corresponding Stripe price IDs
// keep the keys 
const mode = "live"
// const mode = "test"
const CREDIT_PACKAGES = {
    1000: {
        credits: 1000,
        priceId: mode == "live" ? "price_1SjymBLztbkAArmWieLntN8p" : "price_1SSZIuLLKzpERD7RIElpmApU",
        amount: 10000, // in cents
        label: "1000 Credits"
    },
    5000: {
        credits: 5000,
        priceId: mode == "live" ? "price_1Sjym2LztbkAArmWgBILbYdW" : "price_1SSZJ7LLKzpERD7RwLuJHxwf",
        amount: 45000, // in cents
        label: "5000 Credits"
    }
};

/**
 * Creates a Stripe checkout session for MTR Developer credits
 * Supports 2 credit packages: 1000 credits for $100, 5000 credits for $450
 * @param {Request} req - Express request object (must have req.userId from middleware)
 * @param {Response} res - Express response object
 */
export async function mtrDeveloperCheckout(req, res) {
    try {
        const userId = req.userId;
        const { packageId } = req.body;

        if (!userId) {
            return res.status(401).json(
                new apiError(401, "Unauthorized", "User ID not found in request")
            );
        }

        // Validate package selection
        if (!packageId || !CREDIT_PACKAGES[packageId]) {
            return res.status(400).json(
                new apiError(
                    400,
                    "Bad Request",
                    `Invalid package. Available: ${Object.keys(CREDIT_PACKAGES).join(", ")} credits`
                )
            );
        }

        const selectedPackage = CREDIT_PACKAGES[packageId];

        // Create Stripe checkout session
        const checkoutMetadata = {
            payment_method_types: ["card"],
            mode: "payment",
            line_items: [
                {
                    price: selectedPackage.priceId,
                    quantity: 1
                }
            ],
            allow_promotion_codes: true,   // 👈 this enables the "Add promotion code" field
            success_url: `${envVariables.JS_DOC_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}&credits=${selectedPackage.credits}&userId=${userId}`,
            cancel_url: `${envVariables.JS_DOC_URL}/checkout/cancel`,
            metadata: {
                userId: userId,
                credits: selectedPackage.credits,
                package: packageId,
                type: "mtr_developer_credits"
            }
        };


        const session = await createSubscription(checkoutMetadata, "mtr-dev");

        if (!session) {
            return res.status(500).json(
                new apiError(500, "Stripe Error", "Failed to create checkout session")
            );
        }

        return res.status(200).json(
            new apiResponse(
                200,
                {
                    sessionId: session.id,
                    checkoutUrl: session.url,
                    package: {
                        credits: selectedPackage.credits,
                        amount: selectedPackage.amount / 100, // convert to dollars
                        label: selectedPackage.label
                    },
                    createdAt: new Date().toISOString()
                },
                "Checkout session created successfully"
            )
        );

    } catch (error) {
        console.error("Error in mtrDeveloperCheckout:", error);
        return res.status(500).json(
            new apiError(500, error?.message || "Failed to create checkout session")
        );
    }
}
