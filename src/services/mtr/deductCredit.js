import { getUserById } from "../../db/services/MTR/getUserById.js";
import { storeCreditDeductionLog } from "../../db/services/MTR/storeCreditDeductionLog.js";
import { updateUserCredits } from "../../db/services/MTR/updateUserCredits.js";

export async function deductCredit(userId, serviceId, creditToDeduct) {
    try {
        console.log(`MTR:   Starting credit deduction for userId: ${userId}, serviceId: ${serviceId}, creditToDeduct: ${creditToDeduct}`);
        const user = await getUserById(userId);

        if (!user) {
            throw new Error("User not found");
        }

        if (!user.isActiveSubscription) {
            throw new Error("User does not have an active subscription");
        }

        if (user.credits <= 0 && user.additionalCredits <= 0) {
            throw new Error("Insufficient credits");
        }

        const totalCredits = user.credits + user.additionalCredits;
        if (creditToDeduct > totalCredits) {
            throw new Error("Credit to deduct exceeds total available credits");
        }

        if (user.credits >= creditToDeduct) {
            user.credits -= creditToDeduct;
        }
        else {
            user.additionalCredits -= creditToDeduct
        }

        const updateCredits = await updateUserCredits({
            userId,
            credits: Math.max(0, user.credits),
            additionalCredits: Math.max(0, user.additionalCredits)
        })

        const log = await storeCreditDeductionLog({
            userId,
            serviceId,
            creditsDeducted: creditToDeduct
        })
        console.log("Credit deduction log stored:", log);
        console.log("User credits updated successfully:", updateCredits);

        return updateCredits;
    } catch (error) {
        console.error("Error in deductCredit service:", error);
        throw error;
    }
}