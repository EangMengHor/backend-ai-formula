import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_api_key } from "../../tables.js";

/**
 * Fetches all API keys for a specific user
 * Returns API key metadata including name, preview, created date, and call count
 * Does NOT return the actual API key values for security
 * @param {number} userId - The developer user ID
 * @returns {Promise<Array>} Array of API key metadata objects
 */
export async function getUserApiKeys(userId) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(MTR_api_key)
            .select("id, name, apiPreview, created_at, called")
            .eq("userId", userId)
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Error fetching user API keys:", error);
            throw error;
        }

        // Transform the data to include formatted information
        const formattedKeys = data.map((key) => ({
            id: key.id,
            name: key.name || "API_KEY",
            preview: key.apiPreview,
            createdAt: key.created_at,
            callCount: key.called || 0
        }));

        return formattedKeys;
    } catch (error) {
        console.error("Error in getUserApiKeys:", error);
        throw error;
    }
}
