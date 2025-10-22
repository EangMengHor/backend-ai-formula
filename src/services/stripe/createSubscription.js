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

export async function cancelSubscription(subscriptionId) {
    try {
        return await stripe.subscriptions.cancel(subscriptionId);
    } catch (error) {
        console.error("Error in cancelSubscription:", error);
        throw error;
    }
}