import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrUser } from "../../tables.js";

export async function updateUserCredits({
    userId,
    credits,
    additionalCredits
}) {
    try {

        const supabaseClient = await getSupabaseClient();

        const { date, error } = await supabaseClient
            .from(mtrUser)
            .update({
                credits,
                additionalCredits
            })
            .eq("id", userId);

        if (error) {
            console.error("Supabase update error in updateUserCredits:", error);
            throw new Error(`Error updating user credits: ${error.message}`);
        }

        return date;
    } catch (error) {

        console.error("Error in updateUserCredits service:", error);
        throw error;


    }
}