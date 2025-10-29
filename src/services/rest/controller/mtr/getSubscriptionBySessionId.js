import { getPlanByPriceId } from "../../../../db/services/MTR/getPlanByPriceId.js";
import { getSubscriptionBySessionIdService } from "../../../stripe/stripe.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

export async function getSubscriptionBySessionId(req, res) {
    try {
        const { sessionId } = req.params;

        if (!sessionId || typeof sessionId !== 'string') {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Session ID is required and must be a string.")
            );
        }

        // Get FULL data from service
        const fullData = await getSubscriptionBySessionIdService(sessionId);
        console.log("Full Data:", fullData);
        // CLEAN DATA EXTRACTION
        const cleanData = extractCleanData(fullData);

        const planData = await getPlanByPriceId(cleanData.planId);
        
        return res.status(200).json(
            new apiResponse(200, { ...cleanData, ...planData }, `${fullData.type} data fetched successfully.`)
        );

    } catch (error) {
        console.error("Error in getSubscriptionBySessionId controller:", error);
        return res.status(500).json(
            new apiError(500, error?.message || "Error", "An error occurred while fetching data.")
        );
    }
}

// HELPER: Extract ONLY what you need (+ planId!)
function extractCleanData(fullData, sessionMetadata = {}) {
    if (fullData.type === 'one_time_payment') {
        return {
            planName: fullData.paymentIntent.metadata?.product_name || sessionMetadata.product_name || 'One-Time Purchase',
            planId: sessionMetadata.plan_id || fullData.paymentIntent.metadata?.plan_id || fullData.planId || null,
            pricePaid: (fullData.amount / 100).toFixed(2),
            transactionId: fullData.paymentIntent.id,
            transactionDate: new Date(fullData.paymentIntent.created * 1000).toISOString()
        };
    }

    // SUBSCRIPTION CASE
    const price = fullData.price;
    const planName = price.product?.name || 'CPA Professional Package';
    const planId = price.id;

    return {
        planName,
        planId,
        pricePaid: (price.unit_amount / 100).toFixed(2),
        transactionId: fullData.subscription.id,
        transactionDate: new Date(fullData.subscription.created * 1000).toISOString(),
        nextBilling: new Date(fullData.subscription.current_period_end * 1000).toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric'
        })
    };
}