import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_taxfilling } from "../../tables.js";

export async function getJobsByUserId(userId) {
    try {

        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(MTR_taxfilling)
            .select("id,created_at")
            .eq("userId", userId)
            .order("created_at", { ascending: false });
        if (error) {
            throw error;
        }

        return data;

    } catch (error) {

        throw error;

    }
}