import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_DOL_form } from "../../tables.js";

/**
 * Fetches a single Form 5500 entry by ID
 * @param {string} id - The form entry ID
 * @returns {Promise<Object|null>} The form entry or null if not found
 */
export async function getFormById(id) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(MTR_DOL_form)
            .select("*")
            .eq("id", id)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                // No rows returned
                console.log(`[getFormById] No form found with ID: ${id}`);
                return null;
            }
            console.error("[getFormById] Database error:", error);
            throw error;
        }

        return data;

    } catch (error) {
        console.error("[getFormById] Error:", error);
        throw error;
    }
}
