import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_e_filling } from "../../tables.js";

/**
 * Updates an e-filling entry with error status
 * @param {number} id - The ID of the entry to update
 * @param {string} errorMessage - The error message to store
 * @returns {Promise<Object>} The updated entry
 */
export async function updateEntryForErrorById({ id, errorMessage }) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(MTR_e_filling)
            .update({
                isError: true,
                errorMessage
            })
            .eq("id", id)
            .select()
            .single();

        if (error) {
            console.error("[updateEntryForErrorById] Database error:", error);
            throw error;
        }

        console.log(`[updateEntryForErrorById] Updated error status for entry ID: ${data.id}`);
        return data;

    } catch (error) {
        console.error("[updateEntryForErrorById] Error:", error);
        throw error;
    }
}
