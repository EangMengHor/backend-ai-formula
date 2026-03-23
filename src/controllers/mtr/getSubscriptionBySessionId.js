import { getPlanByPriceId } from "../../db/services/MTR/getPlanByPriceId.js";
import { getSubscriptionBySessionIdService } from "../../services/stripe/stripe.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getSubscriptionBySessionId(req, res) {
    try {
        const { sessionId } = req.params;

        if (!sessionId || typeof sessionId !== 'string') {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Session ID is required and must be a string.")
            );
        }

        // This now contains: type, planId, amount, customer, chargeId, etc.
        const fullData = await getSubscriptionBySessionIdService(sessionId);
        console.log("Full Data:", fullData);

        // Extract cleaned + tapfiliate-ready data
        const cleanData = extractCleanData(fullData);

        const planData = await getPlanByPriceId(cleanData.planId);
        // TODO: undo this line if not needed
        // const planData = await getPlanByPriceId("price_1SOKTlPeVNL4ADvcVDSOLB0D"); // TEMP HARDCODED PRICE ID

        // return combined clean data + plan info
        return res.status(200).json(
            new apiResponse(
                200,
                { ...cleanData, ...planData },
                `${fullData.type} data fetched successfully.`
            )
        );

    } catch (error) {
        console.error("Error in getSubscriptionBySessionId controller:", error);
        return res.status(500).json(
            new apiError(500, error?.message || "Error", "An error occurred while fetching data.")
        );
    }
}


// UPDATED extractCleanData
function extractCleanData(fullData) {

    // ONE-TIME PAYMENT FLOW
    if (fullData.type === 'one_time_payment') {
        return {
            type: fullData.type,
            planId: fullData.planId,
            planName: fullData.lineItem?.description || 'One-Time Purchase',
            pricePaid: fullData.amount.toFixed(2),   // Already decimal
            transactionId: fullData.chargeId,        // <-- use ch_xxx
            transactionDate: new Date(fullData.price?.created * 1000).toISOString(),

            // REQUIRED FOR TAPFIALIATE
            customer: fullData.customer,   // cus_xxx
            chargeId: fullData.chargeId,   // ch_xxx
            amount: fullData.amount        // e.g., 200.00
        };
    }


    // SUBSCRIPTION FLOW
    const price = fullData.price;
    const planName = price?.product?.name || 'Subscription Plan';
    const planId = fullData.planId;

    return {
        type: fullData.type,
        planName,
        planId,
        pricePaid: (price.unit_amount / 100).toFixed(2),
        transactionId: fullData.subscription.id,
        transactionDate: new Date(fullData.subscription.created * 1000).toISOString(),
        nextBilling: new Date(fullData.subscription.current_period_end * 1000).toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric'
        }),

        // REQUIRED FOR TAPFIALIATE
        customer: fullData.customer,   // cus_xxx
        chargeId: fullData.chargeId,   // ch_xxx
        amount: fullData.amount        // e.g., 200.00
    };
}
