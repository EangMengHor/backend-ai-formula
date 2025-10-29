import { getMTRServices } from "../../../../db/services/MTR/getMTRServices.js";
import { getPaymentLogs } from "../../../../db/services/MTR/getPaymentLogs.js";
import { getUserById } from "../../../../db/services/MTR/getUserById.js";
import { getUserCreditDeduction } from "../../../../db/services/MTR/getUserCreditDeduction.js";
import { getUserPayments } from "../../../../db/services/MTR/getUserPayments.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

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

        return res.status(200).json(
            new apiResponse(200, {
                user: filteredUser,
                credits: {
                    total: userData?.credits + userData?.additionalCredits - usedCredits || 0,
                    used: usedCredits
                },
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