import { logApiUsage } from "../../../../../db/services/MTR/developerApi/logApiUsage.js";

// fire and forget - log api activity
export default function logApiActivity(key, endpoint, developerId) {
    try {
        const cleanEndpoint = endpoint.replace("/api/mtr", "")
        const keyId = key.split("_")[key.split("_").length - 1];

        const logApiActivity = logApiUsage({
            developerId: developerId,
            apiEndpoint: cleanEndpoint,
            apiKeyId: keyId,
            creditsUsed: PAID_APIS[cleanEndpoint] || 0
        }).then((a) => {
            console.log("Logged API activity for key:", keyId, "endpoint:", cleanEndpoint, a);
        })
        console.log("Logged API activity for key:", keyId, "endpoint:", cleanEndpoint, logApiActivity);
        return true
    } catch (error) {
        console.error("Error logging API activity:", error);
        return false
    }

}