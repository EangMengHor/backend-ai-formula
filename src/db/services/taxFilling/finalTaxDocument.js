import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_taxfilling } from "../../tables.js";

export async function finalTaxDocument(jobId, taxFillingFileUrl) {
    try {
        const supabase = await getSupabaseClient();
        const { data, error } = await supabase
            .from(MTR_taxfilling)
            .update({ taxFillingFileUrl, isLoading: false, isError: false, errorMessage: "" })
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