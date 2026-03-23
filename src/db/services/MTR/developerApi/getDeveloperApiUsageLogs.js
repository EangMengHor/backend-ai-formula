import { getSupabaseClient } from "../../../connections/connectdb.db.js";
import { MTR_develop_api_logs, MTR_api_key } from "../../../tables.js";

/**
 * Retrieves API usage logs for a specific developer
 * Includes all API calls made by the developer with credit deduction details
 * Joins with API key table to get apiPreview instead of raw apiKeyId
 * @param {string} developerId - The ID of the developer
 * @returns {Promise<Array>} Array of API usage log records with cleaned data
 */
export async function getDeveloperApiUsageLogs(developerId) {
    try {

        const supabaseClient = await getSupabaseClient();

        // Fetch logs with joined API key preview data
        const { data, error } = await supabaseClient
            .from(MTR_develop_api_logs)
            .select(`
                id,
                created_at,
                route,
                developerId,
                creditDeducted,
                ${MTR_api_key}:apiKeyId(apiPreview)
            `)
            .eq("developerId", developerId)
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Error fetching developer API usage logs:", error);
            throw error;
        }

        // Clean the response: replace apiKeyId with apiPreview from joined data
        const cleanedData = data.map(log => {
            const apiKeyData = log[MTR_api_key];
            return {
                id: log.id,
                created_at: log.created_at,
                route: log.route,
                developerId: log.developerId,
                creditDeducted: log.creditDeducted,
                apiPreview: apiKeyData?.apiPreview || null
            };
        });

        return cleanedData;

    } catch (error) {

        console.error("Error fetching developer API usage logs:", error);
        throw error;

    }
}
