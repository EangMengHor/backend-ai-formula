import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_e_filling } from "../../tables.js";

/**
 * Creates a new blank e-filling entry in the database
 * @param {string} userId - The ID of the user creating the e-filling
 * @param {string} sessionId - The session ID for file uploads
 * @returns {Promise<Object>} The created entry
 */
export async function storeNewEntry({ userId, sessionId }) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(MTR_e_filling)
            .insert([
                {
                    userId,
                    sessionId,
                    XML: null,
                    form: null,
                    reviewForUser: null,
                    isError: false,
                    errorMessage: null,
                }
            ])
            .select()
            .single();

        if (error) {
            console.error("[storeNewEntry] Database error:", error);
            throw error;
        }

        console.log(`[storeNewEntry] Created e-filling entry with ID: ${data.id}`);
        return data;

    } catch (error) {
        console.error("[storeNewEntry] Error:", error);
        throw error;
    }
}
