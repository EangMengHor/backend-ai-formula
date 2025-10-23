import Stripe from "stripe";
import envVariables from "../../envConfig.js";

const stripe = new Stripe(envVariables.STRIPE_SECRET_KEY, {
    apiVersion: "2024-06-20", // Use latest API version
});

export async function createSubscription(metadata) {
    try {
        return await stripe.checkout.sessions.create(metadata);
    } catch (error) {

        console.error("Error in createSubscription:", error);
        throw error;
    }

}

export async function cancelSubscriptionService(subscriptionId) {
    try {
        return await stripe.subscriptions.cancel(subscriptionId);
    } catch (error) {
        console.error("Error in cancelSubscription:", error);
        throw error;
    }
}

export async function getSubscriptionByIdService(id) {
    try {
        // Try to retrieve as subscription first
        if (id.startsWith('sub_')) {
            const subscription = await stripe.subscriptions.retrieve(id, {
                expand: ['items.data.price']
            });
            return {
                type: 'subscription',
                data: subscription,
                price: subscription.items?.data[0]?.price,
                planId: subscription.items?.data[0]?.price?.id,
                customer: subscription.customer,
                status: subscription.status
            };
        }

        // Try to retrieve as payment intent
        if (id.startsWith('pi_')) {
            const paymentIntent = await stripe.paymentIntents.retrieve(id, {
                expand: ['latest_charge']
            });
            return {
                type: 'payment_intent',
                data: paymentIntent,
                amount: paymentIntent.amount,
                currency: paymentIntent.currency,
                status: paymentIntent.status,
                customer: paymentIntent.customer
            };
        }

        // Fallback: try subscription first, then payment intent
        try {
            const subscription = await stripe.subscriptions.retrieve(id, {
                expand: ['items.data.price']
            });
            return {
                type: 'subscription',
                data: subscription,
                price: subscription.items?.data[0]?.price,
                planId: subscription.items?.data[0]?.price?.id,
                customer: subscription.customer,
                status: subscription.status
            };
        } catch (subError) {
            // If subscription fails, try payment intent
            const paymentIntent = await stripe.paymentIntents.retrieve(id, {
                expand: ['latest_charge']
            });
            return {
                type: 'payment_intent',
                data: paymentIntent,
                amount: paymentIntent.amount,
                currency: paymentIntent.currency,
                status: paymentIntent.status,
                customer: paymentIntent.customer
            };
        }
    } catch (error) {
        console.error("Error in getSubscriptionByIdService:", error);
        throw error;
    }
}

export async function getSubscriptionBySessionIdService(sessionId) {
    try {
        // Step 1: Retrieve session with EXPANDED data (1 API call)
        const session = await stripe.checkout.sessions.retrieve(sessionId, {
            expand: ['subscription', 'payment_intent', 'line_items']
        });

        if (!session) {
            throw new Error("Session not found");
        }

        // CASE 1: SUBSCRIPTION SESSION
        if (session.subscription) {
            const subscription = session.subscription;
            const price = subscription.items?.data[0]?.price;
            const planId = price?.id;

            return {
                type: 'subscription',
                subscription,
                price,
                planId,  // ← EXTRACTED!
                customer: subscription.customer,
                nextBilling: new Date(subscription.current_period_end * 1000),
                status: subscription.status
            };
        }

        // CASE 2: PURE ONE-TIME PAYMENT (NO SUBSCRIPTION)
        if (session.payment_intent && !session.subscription) {
            const lineItem = session.line_items?.data[0];
            const planId = lineItem?.price?.id;  // ← EXTRACTED FROM LINE ITEMS!

            return {
                type: 'one_time_payment',
                subscription: null,
                price: lineItem?.price,
                planId,  // ← EXTRACTED!
                paymentIntent: session.payment_intent,
                amount: session.amount_total,
                currency: session.currency,
                lineItem
            };
        }

        // CASE 3: INVALID SESSION
        throw new Error("No subscription or payment found in session");

    } catch (error) {
        console.error("Error in getSubscriptionBySessionId:", error);
        throw new Error(`Failed to get subscription: ${error.message}`);
    }
}