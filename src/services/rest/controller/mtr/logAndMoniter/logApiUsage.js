import { deductDeveloperCredits } from "../../../../../db/services/MTR/developerApi/deductDeveloperCredits.js";
import { logApiUsage } from "../../../../../db/services/MTR/developerApi/logApiUsage.js";

export default function developerApiUsageMonitoring({
    developerId,
    apiKeyId,
    creditToDeduct,
    apiEndpoint
}) {
    try {
        console.log("developer", {
            developerId,
            apiKeyId,
            creditToDeduct,
            apiEndpoint
        });
        // log api usage
        logApiUsage({
            developerId,
            apiEndpoint,
            apiKeyId,
            creditsUsed:creditToDeduct
        })

        // deduct credit
        deductDeveloperCredits({
            developerId,
            creditsToDeduct: creditToDeduct
        })
    } catch (error) {
        console.error("Error logging API usage:", error);
        throw error;
    }
}