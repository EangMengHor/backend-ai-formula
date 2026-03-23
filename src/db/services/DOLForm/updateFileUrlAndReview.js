import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_DOL_form } from "../../tables.js";

/**
 * Updates the fileUrl and userReview fields for a Form 5500 entry
 * @param {string} id - The form entry ID
 * @param {string} fileUrl - The URL of the uploaded PDF
 * @param {Object} userReview - The user review/consideration data
 * @param {Object} structuredData - The structured data extracted from files
 * @returns {Promise<Object>} The updated form entry
 */
export async function updateFileUrlAndReview({ id, fileUrl, userReview }) {
    try {
        const supabase = await getSupabaseClient();

        const updateData = {
            fileUrl,
            userReview,
            isError: false,
            errorMessage: null
        };

        const { data, error } = await supabase
            .from(MTR_DOL_form)
            .update(updateData)
            .eq("id", id)
            .select()
            .single();

        if (error) {
            console.error("[updateFileUrlAndReview] Database error:", error);
            throw error;
        }

        console.log(`[updateFileUrlAndReview] Updated form ID: ${id}`);
        return data;

    } catch (error) {
        console.error("[updateFileUrlAndReview] Error:", error);
        throw error;
    }
}
