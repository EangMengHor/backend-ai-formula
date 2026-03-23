import { getRedisData, setRedisData } from "../../db/connections/redis.js";
import { getUserById } from "../../db/services/MTR/getUserById.js";
import { getUserPayments } from "../../db/services/MTR/getUserPayments.js";
import { updateFreeCredits } from "../../db/services/MTR/updateFreeCredits.js";
import { getSubscriptionByIdService } from "../stripe/stripe.js";

export async function checkUserCredits(userId, requiredCredits) {
    try {
        const user = await getUserById(userId);
        if (!user) throw new Error("User not found");

        let totalCredits = user.credits + user.additionalCredits;

        // Basic credit insufficiency
        if (totalCredits < requiredCredits) {
            return { valid: false, totalCredits };
        }

        let payments = null;  // prevent double DB calls
        // -------------------------------
        // 1. SUBSCRIPTION VALIDATION LOGIC
        // -------------------------------
        // console.log(`[Subscription Check] Validating subscription status for user ${userId}`);
        // const redisSubscriptionKey = `mtr_subscription_${userId}`;
        // const subRedisData = await getRedisData(redisSubscriptionKey);
        // // Check from Redis cache first
        // if (!subRedisData?.isActiveSubscription) {
        //     console.log(`[Subscription Cache] No active subscription found in cache - Querying database`);

        //     if (!payments) payments = await getUserPayments(userId);

        //     // Find latest subscriptionId from payments that starts with "sub_"
        //     const latestSubscription = payments
        //         .filter(p => p.subscriptionId?.startsWith("sub_"))
        //         .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];

        //     if (!latestSubscription) {
        //         console.log(`[Subscription Error] No subscription record found in payment history`);
        //         return { valid: false, totalCredits, message: "No active subscription found" };
        //     }

        //     console.log(`[Subscription Found] Latest subscription ID: ${latestSubscription.subscriptionId}`);

        //     const subData = await getSubscriptionByIdService(latestSubscription.subscriptionId);

        //     const validStatus = ["active", "trialing"]; // Strict policy (no past_due access)

        //     if (!subData || !validStatus.includes(subData.data.status)) {
        //         console.log(`[Subscription Invalid] Status: ${subData?.data?.status || 'unknown'} - Not in valid states: ${validStatus.join(', ')}`);
        //         return {
        //             valid: false,
        //             totalCredits,
        //             message: "No active subscription found"
        //         };
        //     }

        //     console.log(`[Subscription Valid] Status: ${subData.data.status} - Caching for 1 hour`);

        //     // Cache active subscription for 1 hour
        //     await setRedisData({
        //         key: redisSubscriptionKey,
        //         value: { isActiveSubscription: true },
        //         expiryInSeconds: 3600
        //     });
        // } else {
        //     console.log(`[Subscription Cache] Active subscription confirmed from cache`);
        // }
        // ---------------- ---------------
        // 2. TRIAL CREDIT DEDUCTION LOGIC
        // -------------------------------
        console.log(`[Credit Check] Starting validation for user ${userId} - Required: ${requiredCredits}, Available: ${totalCredits}`);

        // TRIAL CREDIT DEDUCTION LOGIC (expire all remaining free credits)
        if (!user.isTrialCreditsDeducted) {
            const accountAgeMs = Date.now() - new Date(user.created_at).getTime();
            const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
            const accountAgeDays = Math.floor(accountAgeMs / (24 * 60 * 60 * 1000));

            console.log(`[Trial Check] User account is ${accountAgeDays} days old - Trial credits not yet deducted`);

            // Enter IF only after 7 days → expire leftover free credits
            if (accountAgeMs > sevenDaysMs) {
                // if(true){
                console.log(`[Trial Deduction] Account exceeded 7-day trial period - Expiring remaining free credits`);

                if (!payments) payments = await getUserPayments(userId);

                const TRIAL_CREDITS = 50;

                // Total ever credited (trial + paid)
                const totalCreditsEverGranted = payments.reduce(
                    (sum, p) => sum + p.creditsGranted,
                    0
                );

                // Paid credits ever granted
                const paidCreditsEverGranted = Math.max(totalCreditsEverGranted - TRIAL_CREDITS, 0);

                // Paid credits remaining (paid credits are never consumed in this cleanup)
                const paidCreditsRemaining = Math.min(totalCredits, paidCreditsEverGranted);

                // Free credits remaining (trial)
                const freeCreditsRemaining = Math.min(totalCredits - paidCreditsRemaining, TRIAL_CREDITS)

                console.log(`[Trial Calculation] Total granted: ${totalCreditsEverGranted}, Paid: ${paidCreditsEverGranted}, Free remaining: ${freeCreditsRemaining}`);

                // If no free credits left → nothing to expire, just continue
                if (freeCreditsRemaining > 0) {
                    // ❗ EXPIRE ALL remaining free credits
                    const adjustedTotalCredits = totalCredits - freeCreditsRemaining;

                    const mainCredit = Math.max(user.credits - freeCreditsRemaining, 0);
                    const additionalCredit = adjustedTotalCredits - mainCredit;

                    console.log(`[Trial Expire] Removing ${freeCreditsRemaining} free credits - New balance: ${adjustedTotalCredits} (Main: ${mainCredit}, Additional: ${additionalCredit})`);

                    await updateFreeCredits(userId, mainCredit, additionalCredit, true, freeCreditsRemaining);
                    totalCredits = adjustedTotalCredits;
                    if (adjustedTotalCredits < requiredCredits) {
                        return { valid: false, totalCredits: adjustedTotalCredits };
                    }
                }

                console.log(`[Trial Done] Trial credits expired - Now validating against paid credits only`);
            }
        }

        // -------------------------------
        // 3. FULLY VALID
        // -------------------------------
        console.log(`[Validation Success] All checks passed - User ${userId} authorized with ${totalCredits} credits`);

        return {
            valid: true,
            totalCredits
        };

    } catch (error) {
        console.error("Error in checkUserCredits service:", error);
        throw error;
    }
}
