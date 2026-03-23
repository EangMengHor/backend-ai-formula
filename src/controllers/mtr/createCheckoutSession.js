import envVariables from "../../config/envConfig.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { getUserPayments } from "../../db/services/MTR/getUserPayments.js";
import { createSubscription } from "../../services/stripe/stripe.js";
import { getUserById } from "../../db/services/MTR/getUserById.js";



const subscriptionPriceId = process.env.NODE_ENV === "production" ? "price_1SOKTlPeVNL4ADvcVDSOLB0D" : "price_1SIrGNBaYIcX4Xc6ZXzmznyP"

export async function createCheckoutSession(req, res) {
    try {
        const { email, priceId, mode, tapTrackingId } = req.body; // <-- added tapTrackingId
        console.log("Request Body:", req.body);
        if (!email || !priceId) {
            return res
                .status(400)
                .json(new apiError(400, "Email and Price ID are required", "Bad Request"));
        }
        const userId = req.user?.id;
        const user = await getUserById(userId);

        if (!user) {
            return res
                .status(404)
                .json(new apiError(404, "User not found", "Not Found"));
        }

        if (user && !user.isOTPVerified) {
            return res
                .status(403)
                .json(new apiError(403, "User email is not verified", "Forbidden"));
        }

        const allUserPayments = await getUserPayments(userId);
        const isSubscription = priceId === subscriptionPriceId;
        console.log("allUserPayments:", allUserPayments);
        if (mode == "payment" && !user.isActiveSubscription) {
            return res
                .status(400)
                .json(new apiError(400, "Please Purchase Monthly Plan To Buy Additional Credits", "Bad Request"));
        }

        // Check if user had any previous monthly plan (for trial eligibility)
        const hasHadMonthlyPlanBefore = allUserPayments && allUserPayments.length > 0
            ? allUserPayments.some(payment => payment.isAdditionalCredits == false)
            : false;

        if (allUserPayments && allUserPayments.length > 0) {
            const monthlyPlan = allUserPayments.find(payment => payment.isAdditionalCredits == false);
            console.log("monthlyPlan:", monthlyPlan);
            if (mode == "subscription" && monthlyPlan) {
                return res
                    .status(400)
                    .json(new apiError(400, "User already has an active subscription.", "Bad Request"));
            }

            if (mode == "payment" && !monthlyPlan) {
                return res
                    .status(400)
                    .json(new apiError(400, "Please Purchase Monthly Plan To Buy Additional Credits", "Bad Request"));
            }
        }



        // Only add trial period if user is subscribing and has never had a monthly plan before
        const isTrial = isSubscription && !hasHadMonthlyPlanBefore;
        console.log(`trial ${isTrial} | isSubscription: ${isSubscription} | hasHadMonthlyPlanBefore: ${hasHadMonthlyPlanBefore}`);
        // Build subscription configuration
        const subscriptionConfig = {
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
            success_url: `${envVariables.MTR_FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}&isTrial=${isTrial}`,
            cancel_url: `${envVariables.MTR_FRONTEND_URL}/cancel`,
            metadata: {
                env: envVariables.NODE_ENV || "production",
                userId: userId || "unknown",
                plan: priceId,
                mode: mode || "subscription",
                tap_tracking_id: tapTrackingId || "",
                isTrial
            },
            automatic_tax: { enabled: true },
        };
        if (isTrial) {
            console.log("Adding trial period to subscription for user:", userId);
            subscriptionConfig.subscription_data = {
                trial_period_days: 7
            };
        }

        const session = await createSubscription(isSubscription ? subscriptionConfig : {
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
            success_url: `${envVariables.MTR_FRONTEND_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${envVariables.MTR_FRONTEND_URL}/cancel`,
            metadata: {
                env: envVariables.NODE_ENV || "production",
                userId: userId || "unknown",
                plan: priceId,
                mode: mode || "subscription",
                tap_tracking_id: tapTrackingId || ""
            },
            automatic_tax: { enabled: true },
        });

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
            .json(new apiError(500, error.message, "Internal Server Error"));
    }
}
