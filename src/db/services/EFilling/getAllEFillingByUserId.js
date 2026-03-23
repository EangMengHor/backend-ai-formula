import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_e_filling } from "../../tables.js";

/**
 * Fetches all e-filling entries for a specific user
 * @param {string} userId - The user ID
 * @returns {Promise<Array>} Array of e-filling entries
 */
export async function getAllEFillingByUserId(userId) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(MTR_e_filling)
            .select("*")
            .eq("userId", userId)
            .order("created_at", { ascending: false });

        if (error) {
            console.error("[getAllEFillingByUserId] Database error:", error);
            throw error;
        }

        console.log(`[getAllEFillingByUserId] Found ${data?.length || 0} e-filling entries for user ${userId}`);
        return data || [];

    } catch (error) {
        console.error("[getAllEFillingByUserId] Error:", error);
        throw error;
    }
}
