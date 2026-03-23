import { getSupabaseClient } from "../../../connections/connectdb.db.js";
import { MTR_developer_payment } from "../../../tables.js";

export async function getDeveloperPaymentLogs(developerId) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(MTR_developer_payment)
            .select("*")
            .eq("userId", developerId)
            .order("created_at", { ascending: false });
            
        if (error) {
            console.error("Error fetching developer payment logs:", error);
            throw error;
        }

        return data;
    } catch (error) {
        console.error("Error fetching developer payment logs:", error);
        throw error;
    }
}