import { getRedisData, setRedisData } from "../../db/connections/redis.js";
import { getMTRServices } from "../../db/services/MTR/getMTRServices.js";
import { getPaymentLogs } from "../../db/services/MTR/getPaymentLogs.js";
import { getUserById } from "../../db/services/MTR/getUserById.js";
import { getUserCreditDeduction } from "../../db/services/MTR/getUserCreditDeduction.js";
import { getUserPayments } from "../../db/services/MTR/getUserPayments.js";
import { getSubscriptionByIdService } from "../../services/stripe/stripe.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

/**
 * Filters user data to return only necessary fields
 * Removes sensitive data like passwords, OTP, and internal fields
 */
function filterUserData(userData) {
    if (!userData) return null;

    const { password, OTP, OTP_created_at, ...filteredUser } = userData;
    return filteredUser;
}

/**
 * Filters payment logs to return only relevant fields
 * Parses metadata JSON string to object
 */
function filterPaymentLogs(logs) {
    if (!logs || logs.length === 0) return [];

    return logs.map(log => {
        let parsedMetadata = {};

        // Parse metadata JSON string if it exists
        if (log.metadata) {
            try {
                parsedMetadata = JSON.parse(log.metadata);
            } catch (e) {
                console.error("Failed to parse metadata:", log.metadata);
                parsedMetadata = {};
            }
        }

        return {
            id: log.id,
            created_at: log.created_at,
            subscriptionId: log.subscriptionId,
            planId: log.planId,
            log: log.log,
            metadata: parsedMetadata
        };
    });
}

/**
 * Filters user payment data to return only relevant fields
 * Removes userId since it's already in the request context
 */
function filterUserPayments(payments) {
    if (!payments || payments.length === 0) return [];

    return payments.map(payment => {
        const { userId, ...filteredPayment } = payment;
        return filteredPayment;
    });
}

export async function getUserSubscriptionData(req, res) {
    try {
        const userId = req.user.id;

        if (!userId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "User ID is required.")
            );
        }

        // Make all four requests in parallel
        const [userData, paymentLogs, userPayments, userCreditDeduction, allServices] = await Promise.all([
            getUserById(userId),
            getPaymentLogs(userId),
            getUserPayments(userId),
            getUserCreditDeduction(userId),
            getMTRServices()
        ]);
        // const redisSubscriptionKey = `mtr_subscription_${userId}`;
        // const subRedisData = await getRedisData(redisSubscriptionKey);
        // let isActiveSubscription = false;
        // // Check from Redis cache first
        // if (!subRedisData?.isActiveSubscription) {
        //     console.log(`[Subscription Cache] No active subscription found in cache - Querying database`);

        //     if (!userPayments) userPayments = await getUserPayments(userId);

        //     // Find latest subscriptionId from payments that starts with "sub_"
        //     const latestSubscription = userPayments
        //         .filter(p => p.subscriptionId?.startsWith("sub_"))
        //         .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];

        //     if (!latestSubscription) {
        //         console.log(`[Subscription Error] No subscription record found in payment history`);
        //         return { valid: false, message: "No active subscription found" };
        //     }

        //     console.log(`[Subscription Found] Latest subscription ID: ${latestSubscription.subscriptionId}`);

        //     const subData = await getSubscriptionByIdService(latestSubscription.subscriptionId);

        //     const validStatus = ["active", "trialing"]; // Strict policy (no past_due access)

        //     if (!subData || !validStatus.includes(subData.data.status)) {
        //         console.log(`[Subscription Invalid] Status: ${subData?.data?.status || 'unknown'} - Not in valid states: ${validStatus.join(', ')}`);
        //         isActiveSubscription = false;
        //     }
        //     else {
        //         isActiveSubscription = true;
        //         await setRedisData({
        //             key: redisSubscriptionKey,
        //             value: { isActiveSubscription: true },
        //             expiryInSeconds: 1800
        //         });
        //     }
        //     console.log(`[Subscription Valid] Status: ${subData.data.status} - Caching for 1 hour`);

        //     // Cache active subscription for 1 hour

        // }
        // else {
        //     console.log(`[Subscription Cache] Active subscription confirmed from cache`);
        //     isActiveSubscription = true;
        // }
        if (!userData) {
            return res.status(404).json(
                new apiError(404, "User not found.", "Not Found")
            );
        }

        // Filter and clean data
        const filteredUser = filterUserData(userData);
        const filteredPaymentLogs = filterPaymentLogs(paymentLogs);
        const filteredUserPayments = filterUserPayments(userPayments);
        const filteredUserCreditDeduction = userCreditDeduction.map(i => ({
            service: allServices.find(s => s.id === i.serviceId)?.title || null,
            deducted: i.creditsDeducted,
            created_at: i.created_at
        }))
        const usedCredits = userCreditDeduction.reduce((acc, curr) => acc + curr.creditsDeducted, 0)

        const latestSubscriptionId = filteredUserPayments.filter(p => p.isAdditionalCredits === false && p.subscriptionId?.startsWith("sub_"))[0]?.subscriptionId;
        let userSubscriptionData = {
            subscriptionId: null,
            status: "unknown",
            nextBilling: null,
            nextCancellation: null,
        }
        if (latestSubscriptionId) {

            const subData = await getSubscriptionByIdService(latestSubscriptionId);
            console.log("Latest subscription data fetched by ID:", subData);
            if (subData && subData.data.status == "active" && subData.data.cancel_at_period_end === true) {
                userSubscriptionData = {
                    subscriptionId: latestSubscriptionId,
                    status: "active",
                    nextBilling: new Date(subData.data.current_period_end * 1000),
                    nextCancellation: new Date(subData.data.current_period_end * 1000),
                };
            }
            else if (subData && subData.data.status == "active") {
                userSubscriptionData = {
                    subscriptionId: latestSubscriptionId,
                    status: "active",
                    nextBilling: new Date(subData.data.current_period_end * 1000),
                    nextCancellation: null,
                };
            }
            else {
                userSubscriptionData = {
                    subscriptionId: latestSubscriptionId,
                    status: subData ? subData.data.status : "unknown",
                    nextBilling: null,
                    nextCancellation: null,
                };
            }

        }

        return res.status(200).json(
            new apiResponse(200, {
                // user: isActiveSubscription ? filteredUser : { ...filteredUser, isActiveSubscription: false },
                user: filteredUser,
                credits: {
                    total: userData?.credits + userData?.additionalCredits - usedCredits || 0,
                    used: usedCredits
                },
                subscription: userSubscriptionData, 
                paymentLogs: filteredPaymentLogs,
                userPayments: filteredUserPayments,
                creditDeduction: filteredUserCreditDeduction
            }, "User subscription data fetched successfully.")
        );
    } catch (error) {
        console.error("Error in getUserSubscriptionData controller:", error);
        res.status(500).json(
            new apiError(500, error?.message, "An error occurred while fetching user subscription data")
        );
    }
}