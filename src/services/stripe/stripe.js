import Stripe from "stripe";
import envVariables from "../../config/envConfig.js";

// Create stripe instances for different accounts
const stripeInstances = {
    mtr: new Stripe(envVariables.STRIPE_SECRET_KEY, {
        apiVersion: "2024-06-20", // Use latest API version
    }),
    "mtr-dev": new Stripe(envVariables.STRIPE_SECRET_KEY_JS || envVariables.STRIPE_SECRET_KEY, {
        apiVersion: "2024-06-20", // Use latest API version
    })
};

/**
 * Get stripe instance for the specified account
 * @param {string} account - Account type: "mtr" or "mtr-dev"
 * @returns {Stripe} Stripe instance for the account
 */
function getStripeInstance(account = "mtr") {
    console.log(`Using Stripe account: ${account}`);
    return stripeInstances[account] || stripeInstances.mtr;
}

export async function createSubscription(metadata, account = "mtr") {
    try {
        const stripe = getStripeInstance(account);
        return await stripe.checkout.sessions.create(metadata);
    } catch (error) {

        console.error("Error in createSubscription:", error);
        throw error;
    }
}

export async function getSubscriptionByIdService(id, account = "mtr") {
    try {
        const stripe = getStripeInstance(account);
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

export async function getSubscriptionBySessionIdService(sessionId, account = "mtr") {
    try {
        const stripe = getStripeInstance(account);
        const session = await stripe.checkout.sessions.retrieve(sessionId, {
            expand: [
                'subscription',
                'subscription.latest_invoice',
                'subscription.latest_invoice.payment_intent',
                'subscription.latest_invoice.payment_intent.charges',
                'line_items'
            ]
        });


        if (!session) {
            throw new Error("Session not found");
        }

        const customerId = session.customer;

        let chargeId = null;
        let amount = 0;

        // Subscription case → charge lives on the invoice itself
        if (session.subscription?.latest_invoice?.charge) {
            chargeId = session.subscription.latest_invoice.charge;
        }

        // One-time checkout fallback → charge is on payment_intent
        if (!chargeId && session.payment_intent?.charges?.data?.[0]?.id) {
            chargeId = session.payment_intent.charges.data[0].id;
        }

        // Get amount from session first
        amount = session.amount_total / 100; // convert from cents to dollars

        // If amount is 0 (trial period), try to get the actual subscription price
        if (amount === 0 && session.subscription?.items?.data?.[0]?.price?.unit_amount) {
            amount = session.subscription.items.data[0].price.unit_amount / 100;
        }

        // CASE 1: Subscription flow
        if (session.subscription) {
            const subscription = session.subscription;
            const price = subscription.items?.data[0]?.price;
            const planId = price?.id;

            // Check if subscription is in trial period
            const isTrialing = subscription.status === 'trialing' || (subscription.trial_end && subscription.trial_end > Date.now() / 1000);

            return {
                type: 'subscription',
                subscription,
                price,
                planId,
                customer: customerId,
                chargeId,          // <-- Will be null during trial, populated after first charge
                amount,            // <-- Shows subscription price even during trial
                isTrialing,        // <-- Indicates if subscription is in trial period
                nextBilling: new Date(subscription.current_period_end * 1000),
                status: subscription.status
            };
        }

        // CASE 2: One-time payment
        if (session.payment_intent && !session.subscription) {
            const lineItem = session.line_items?.data[0];
            const planId = lineItem?.price?.id;

            return {
                type: 'one_time_payment',
                subscription: null,
                price: lineItem?.price,
                planId,
                customer: customerId,
                chargeId,          // <-- Needed for Tapfiliate
                amount,            // <-- Needed for Tapfiliate
                currency: session.currency,
                lineItem
            };
        }

        throw new Error("No subscription or payment found in session");

    } catch (error) {
        console.error("Error in getSubscriptionBySessionId:", error);
        throw new Error(`Failed to get subscription: ${error.message}`);
    }
}

// function cancel the plan -- no refund -- cancel at period end
export async function cancelSubscriptionService(subscriptionId, account = "mtr") {
    try {
        const stripe = getStripeInstance(account);
        const cancelSub = await stripe.subscriptions.update(subscriptionId, {
            cancel_at_period_end: true
        });
        return cancelSub;
    } catch (error) {
        console.error("Error in cancelSubscription:", error);
        throw new Error("Failed to cancel subscription");
    }
}