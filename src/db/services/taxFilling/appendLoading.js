import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_taxfilling } from "../../tables.js";

export async function appendingLoading(jobId, newLoadingMessage) {
    try {
        const supabase = await getSupabaseClient();

        // read current array
        const { data: row, error: readErr } = await supabase
            .from(MTR_taxfilling)
            .select("loadingLogs")
            .eq("id", jobId)
            .single();
        if (readErr) throw readErr;

        const updated = [...(row.loadingLogs || []), newLoadingMessage];

        const { data, error } = await supabase
            .from(MTR_taxfilling)
            .update({ loadingLogs: updated })
            .eq("id", jobId)
            .select()
            .single();
        if (error) throw error;
        return data;
    } catch (error) {

        throw error;

    }
}