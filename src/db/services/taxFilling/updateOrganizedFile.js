import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_taxfilling } from "../../tables.js";

export async function updateOrganizedFile(jobId, organizedFile) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(MTR_taxfilling)
            .update({ organizedFiles: organizedFile, isInterrogationDone: true })
            .eq('id', jobId)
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