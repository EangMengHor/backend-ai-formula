import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_DOL_form } from "../../tables.js";

/**
 * Creates a new blank Form 5500 entry in the database
 * @param {string} userId - The ID of the user creating the form
 * @param {string} sessionId - The session ID for file uploads
 * @returns {Promise<Object>} The created form entry
 */
export async function createNewFormEntry({ userId, sessionId }) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(MTR_DOL_form)
            .insert([
                {
                    userId,
                    sessionId,
                    fileUrl: null,
                    userReview: null,
                    isError: false,
                    errorMessage: null,
                }
            ])
            .select()
            .single();

        if (error) {
            console.error("[createNewFormEntry] Database error:", error);
            throw error;
        }

        console.log(`[createNewFormEntry] Created form entry with ID: ${data.id}`);
        return data;

    } catch (error) {
        console.error("[createNewFormEntry] Error:", error);
        throw error;
    }
}
