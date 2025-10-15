import { getUserById } from "../../../../db/services/auth/getUserById.js";
import { getRegistrationDataById } from "../../../../db/services/MTR/getRegistrationDataById.js";
import { maskEmailSimple } from "../../../../libs/utils.js";
// pass maxValidation in opts to set expiration time in ms 
export async function validateRegistrationId(registrationId, opts = {}) {
    try {
        const validation = opts.maxValidation || (1000 * 60 * 60 * 12 * 7); // default to 7 days
        const data = await getRegistrationDataById(registrationId);

        if (!data) {
            throw new Error("Invalid registration ID.");
        }

        const isAlreadyUsed = data.isRegistered || Boolean(data.userId);

        let userData = null;
        let maskedEmail = null;
        if (isAlreadyUsed && data.userId) {
            userData = await getUserById(data.userId);
            maskedEmail = maskEmailSimple(userData.email, { localKeepStart: 2, domainKeepStart: 4, domainKeepTld: true })
        }

        const createdAtTime = new Date(data.created_at).getTime();
        const currentTime = Date.now();
        const timeDiff = currentTime - createdAtTime;
        const isExpired = timeDiff > validation;

        console.log({
            isExpired,
            createdAt: data.created_at,
            createdAtTime,
            currentTime,
            timeDiff,
            validation,
            daysOld: timeDiff / (1000 * 60 * 60 * 24)
        });

        return {
            ...data,
            ...userData,
            maskedEmail,
            isAlreadyUsed,
            isExpired
        }
    } catch (error) {

        console.error("Error in validateRegistrationId:", error);
        throw new Error("An error occurred while validating the registration ID.");

    }

}