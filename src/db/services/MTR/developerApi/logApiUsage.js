import { getSupabaseClient } from "../../../connections/connectdb.db.js";
import { MTR_develop_api_logs } from "../../../tables.js";

export async function logApiUsage({
    developerId,
    apiEndpoint,
    creditsUsed,
    apiKeyId
}) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(MTR_develop_api_logs)
            .insert([
                {
                    apiKeyId,
                    route: apiEndpoint,
                    developerId,
                    creditDeducted: creditsUsed,
                }
            ])
            .single();

        if (error) {
            console.error("Error inserting API usage log:", error);
            throw error;
        }

        return data;
    } catch (error) {
        console.error("Error logging API usage:", error);
        throw error;
    }
}