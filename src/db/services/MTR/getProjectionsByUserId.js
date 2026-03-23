import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrProjectionHistory } from "../../tables.js";

export async function getProjectionByUserId(userId) {
    try {

        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(mtrProjectionHistory)
            .select("id,created_at")
            .eq("userId", userId)
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Supabase select error in getProjectionByUserId:", error);
            throw error;
        }

        return data;
    } catch (error) {

        console.error("Error in getProjectionByUserId service:", error);
        throw error;

    }
}