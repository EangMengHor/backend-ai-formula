import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_DOL_form } from "../../tables.js";

/**
 * Updates the error status and message for a Form 5500 entry
 * @param {string} id - The form entry ID
 * @param {boolean} isError - Whether an error occurred
 * @param {string} errorMessage - The error message
 * @returns {Promise<Object>} The updated form entry
 */
export async function updateErrorStatus({ id, isError, errorMessage }) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(MTR_DOL_form)
            .update({
                isError,
                errorMessage: isError ? errorMessage : null
            })
            .eq("id", id)
            .select()
            .single();

        if (error) {
            console.error("[updateErrorStatus] Database error:", error);
            throw error;
        }

        console.log(`[updateErrorStatus] Updated error status for form ID: ${id}, isError: ${isError}`);
        return data;

    } catch (error) {
        console.error("[updateErrorStatus] Error:", error);
        throw error;
    }
}
