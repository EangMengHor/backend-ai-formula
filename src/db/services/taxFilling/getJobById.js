import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_taxfilling } from "../../tables.js";

export async function getJobById(jobId) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(MTR_taxfilling)
            .select()
            .eq("id", jobId)
            .single();

        if (error) {
            throw error;
        }

        return data;
    } catch (error) {
        throw error;
    }
}