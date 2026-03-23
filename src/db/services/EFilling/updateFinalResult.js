import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_e_filling } from "../../tables.js";

/**
 * Updates an e-filling entry with final result (XML and review text)
 * @param {number} id - The ID of the entry to update
 * @param {string} XML - The generated XML content
 * @param {string} reviewForUser - Human-readable summary for the user
 * @returns {Promise<Object>} The updated entry
 */
export async function updateFinalResult({ id, XML, reviewForUser }) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(MTR_e_filling)
            .update({
                XML,
                form: "form 5500",
                reviewForUser,
                isError: false,
                errorMessage: null
            })
            .eq("id", id)
            .select()
            .single();

        if (error) {
            console.error("[updateFinalResult] Database error:", error);
            throw error;
        }

        console.log(`[updateFinalResult] Updated entry with ID: ${data.id}`);
        return data;

    } catch (error) {
        console.error("[updateFinalResult] Error:", error);
        throw error;
    }
}
