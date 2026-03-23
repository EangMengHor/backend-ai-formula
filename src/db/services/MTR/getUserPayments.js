import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrUserPayment } from "../../tables.js";

export async function getUserPayments(userId) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(mtrUserPayment)
            .select("*")
            .eq("userId", userId)
            .order('created_at', { ascending: false });

        if (error) {
            console.error("Supabase select error in getUserPayments:", error);
            throw error;
        }
        return data;


    } catch (error) {

        console.error("Error in getUserPayments service:", error);
        throw error;

    }
}