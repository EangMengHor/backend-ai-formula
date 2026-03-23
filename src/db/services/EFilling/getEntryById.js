import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_e_filling } from "../../tables.js";

/**
 * Gets an e-filling entry by ID
 * @param {number} id - The ID of the entry to retrieve
 * @returns {Promise<Object|null>} The entry object or null if not found
 */
export async function getEntryById(id) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(MTR_e_filling)
            .select("*")
            .eq("id", id)
            .single();

        // PGRST116 = not found error from Supabase
        if (error && error.code !== 'PGRST116') {
            console.error("[getEntryById] Database error:", error);
            throw error;
        }

        if (error && error.code === 'PGRST116') {
            console.log(`[getEntryById] Entry with ID ${id} not found`);
            return null;
        }

        console.log(`[getEntryById] Retrieved entry with ID: ${data.id}`);
        return data;

    } catch (error) {
        console.error("[getEntryById] Error:", error);
        throw error;
    }
}
