import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_taxfilling } from "../../tables.js";

export async function updateLiveFile(jobId, liveFiles) {
    try {
        const supabase = await getSupabaseClient()
        const { data, error } = await supabase
            .from(MTR_taxfilling)
            .update({ liveFilePreview: liveFiles })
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