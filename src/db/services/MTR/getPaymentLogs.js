import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrPaymentLogs } from "../../tables.js";

export async function getPaymentLogs(userId) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(mtrPaymentLogs)
            .select("*")
            .eq("userId", userId)
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Supabase select error in getPaymentLogs:", error);
            throw error;
        }

        return data;
    } catch (error) {

        console.error("Error in getPaymentLogs service:", error);
        throw error;

    }
}