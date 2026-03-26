import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptErrorLogsTable } from "../../tables.js";

export async function createMpptErrorLog({ jobId = null, error, metadata = {} }) {
    try {
        const supabase = await getSupabaseClient();

        const { data, errorDb } = await supabase
            .from(mpptErrorLogsTable)
            .insert([
                {
                    jobId: jobId || null,
                    error: error,
                    metadata: metadata
                }
            ])
            .select("*");

        if (errorDb) {
            console.error("[mpptErrorLog] Supabase error while storing error log:", errorDb);
            throw new Error("Failed to store MPPT error log");
        }

        console.log("[mpptErrorLog] Error log stored successfully", data[0]?.id);
        return data[0];
    } catch (err) {
        // Never throw from here — error logging must never crash the caller
        console.error("[mpptErrorLog] Failed to persist error log:", err.message);
    }
}
