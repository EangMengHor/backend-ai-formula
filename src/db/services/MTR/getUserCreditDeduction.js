import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrUserCreditDeduction } from "../../tables.js";

export async function getUserCreditDeduction(userId) {
    try {

        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(mtrUserCreditDeduction)
            .select("*")
            .eq("userId", userId)
            .order("created_at", { ascending: false });


        if (error) {
            console.error("Supabase select error in getUserCreditDeduction:", error);
            throw error;
        }

        return data;

    } catch (error) {

        console.error("Error in getUserCreditDeduction service:", error);
        throw error;


    }
}