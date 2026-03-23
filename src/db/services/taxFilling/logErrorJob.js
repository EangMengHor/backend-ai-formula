import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_taxfilling } from "../../tables.js";

export async function logErrorJob(jobId, errorMessage) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(MTR_taxfilling)
            .update({ isError: true, isLoading: false, errorMessage })
            .eq("id", jobId)
            .select()
            .single();

        if (error) {
            throw error;
        }

        return data;
    } catch (error) {
        throw error;
    }
}