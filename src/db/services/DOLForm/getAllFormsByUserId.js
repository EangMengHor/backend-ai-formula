import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_DOL_form } from "../../tables.js";

/**
 * Fetches all Form 5500 entries for a specific user
 * @param {string} userId - The user ID
 * @returns {Promise<Array>} Array of form entries
 */
export async function getAllFormsByUserId(userId) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(MTR_DOL_form)
            .select("*")
            .eq("userId", userId)
            .order("created_at", { ascending: false });

        if (error) {
            console.error("[getAllFormsByUserId] Database error:", error);
            throw error;
        }

        console.log(`[getAllFormsByUserId] Found ${data?.length || 0} forms for user ${userId}`);
        return data || [];

    } catch (error) {
        console.error("[getAllFormsByUserId] Error:", error);
        throw error;
    }
}
