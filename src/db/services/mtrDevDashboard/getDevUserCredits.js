import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_api_users } from "../../tables.js";

/**
 * Gets the current credits for an MTR Developer user
 * @param {number} userId - The developer user ID
 * @returns {Promise<number>} The number of credits available
 */
export async function getDevUserCredits(userId) {
    try {
        if (!userId) {
            throw new Error("User ID is required");
        }

        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(MTR_api_users)
            .select("credits")
            .eq("id", userId)
            .single();

        if (error) {
            console.error("Error fetching user credits:", error);
            throw new Error("Failed to fetch user credits");
        }

        if (!data) {
            throw new Error("User not found");
        }

        return data.credits || 0;

    } catch (error) {
        console.error("Error in getDevUserCredits:", error);
        throw error;
    }
}
