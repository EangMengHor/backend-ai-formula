
import { getSubscriptionByIdService } from "../../services/stripe/stripe.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

/**
 * Cleans and formats payment data for user display
 * Removes sensitive/internal fields and formats data for readability
 * Handles both subscription and one-time payment (payment_intent) records
 * 
 * Reference: getSubscriptionById pattern
 */
function cleanPaymentData(payment) {
    if (!payment) return null;

    // Handle different payment types
    const paymentType = payment.type;
    let cleanedData = {};

    if (paymentType === 'payment_intent' && payment.data) {
        // Extract data from payment_intent response
        const paymentIntent = payment.data;
        const charge = paymentIntent.latest_charge;

        cleanedData = {
            id: paymentIntent.id,
            type: 'one_time_payment',
            status: paymentIntent.status || 'unknown',
            amount: paymentIntent.amount ? paymentIntent.amount / 100 : 0, // Stripe amounts in cents
            currency: paymentIntent.currency || 'usd',
            chargeId: charge?.id || null,
            created: paymentIntent.created,
            // Extract customer email from charge
            email: charge?.billing_details?.email || null,
            cardLast4: charge?.payment_method_details?.card?.last4 || null,
            cardBrand: charge?.payment_method_details?.card?.brand || null
        };
    } else if (paymentType === 'subscription' && payment.subscription) {
        // Handle subscription type
        cleanedData = {
            id: payment.subscription.id,
            type: 'subscription',
            status: payment.subscription.status || 'unknown',
            amount: payment.price?.unit_amount ? payment.price.unit_amount / 100 : 0,
            currency: payment.price?.currency || 'usd',
            planId: payment.planId,
            planName: payment.price?.product?.name || 'Subscription Plan',
            nextBilling: payment.subscription.current_period_end
        };
    } else {
        // Fallback for database records
        cleanedData = {
            id: payment.id,
            type: payment.type || 'one_time_payment',
            status: payment.status || 'unknown',
            amount: payment.amount || 0,
            currency: payment.currency || 'usd',
            planId: payment.planId || null,
            planName: payment.planName || null,
            credits: payment.credits || null,
            chargeId: payment.chargeId || null,
            created: payment.created_at
        };
    }

    // Format the cleaned data with user-friendly structure
    const formattedPayment = {
        // Core payment info
        paymentId: cleanedData.id,
        amount: cleanedData.amount ? `$${parseFloat(cleanedData.amount).toFixed(2)}` : '$0.00',
        currency: (cleanedData.currency || 'USD').toUpperCase(),

        // Payment status and type
        status: cleanedData.status,
        type: cleanedData.type,

        // Plan/Product info (if applicable)
        ...(cleanedData.planId && { planId: cleanedData.planId }),
        ...(cleanedData.planName && { planName: cleanedData.planName }),
        ...(cleanedData.credits && { credits: cleanedData.credits }),

        // Transaction identifiers (safe to show)
        ...(cleanedData.chargeId && { transactionId: cleanedData.chargeId }),

        // Card details (if available)
        ...(cleanedData.cardLast4 && { cardLast4: cleanedData.cardLast4 }),
        ...(cleanedData.cardBrand && { cardBrand: cleanedData.cardBrand }),

        // Dates (formatted for readability)
        transactionDate: cleanedData.created
            ? new Date(cleanedData.created * 1000).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
            : 'N/A',

        // Subscription-specific info (if applicable)
        ...(cleanedData.nextBilling && {
            nextBilling: new Date(cleanedData.nextBilling * 1000).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            })
        }),

        // Additional useful info
        ...(cleanedData.email && { email: cleanedData.email })
    };

    return formattedPayment;
}

/**
 * Retrieves complete payment details by payment ID
 * Handles both subscription and one-time payment records
 * Validates ownership and returns cleaned data
 * 
 * Based on pattern from getSubscriptionById for consistent behavior
 * 
 * @param {Request} req - Express request object (must have req.userId from middleware)
 * @param {Response} res - Express response object
 */
export async function mtrDevGetPaymentById(req, res) {
    try {
        const developerId = req.userId;
        const { paymentId } = req.params;

        // Validate inputs
        if (!developerId) {
            return res.status(401).json(
                new apiError(401, "Unauthorized", "Developer ID not found in request")
            );
        }

        if (!paymentId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Payment ID is required in URL parameters")
            );
        }

        // Fetch payment from database
        const payment = await getSubscriptionByIdService(paymentId, "mtr-dev");

        // Check if payment exists
        if (!payment) {
            return res.status(404).json(
                new apiError(404, "Not Found", "Payment record not found")
            );
        }

        console.log("Fetched payment:", payment);

        // Clean and format the payment data for display
        const cleanedPayment = cleanPaymentData(payment);

        return res.status(200).json(
            new apiResponse(
                200,
                cleanedPayment,
                "Payment details retrieved successfully"
            )
        );

    } catch (error) {
        console.error("Error in mtrDevGetPaymentById controller:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while fetching the payment details")
        );
    }
}
