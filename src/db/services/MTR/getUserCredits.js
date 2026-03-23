import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrUser } from "../../tables.js";

export async function getUserCreditsDb(userId) {
    try {

        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(mtrUser)
            .select("*")
            .eq("id", userId);

        if (error) {
            console.error("Supabase select error in getUserCredits:", error);
            throw error;
        }

        if (!data || data.length === 0) {
            throw new Error("User not found with the provided ID");
        }

        return {
            credits: data[0].credits + data[0].additionalCredits,
            additionalCredits: data[0].additionalCredits,
            creditsPurchased: data[0].credits
        }
    } catch (error) {

        console.error("Error in getUserCredits service:", error);
        throw error;

    }
}