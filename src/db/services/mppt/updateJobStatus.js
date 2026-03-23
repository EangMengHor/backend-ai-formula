import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptJobTable } from "../../tables.js";

export async function updateMpptJobStatus({
    jobId,
    status,
    answer
}) {
    try {
        if (!jobId || !status || status.trim().length === 0) {
            throw new Error("jobId and status are required to update job status");
        }

        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(mpptJobTable)
            .update({ status,answer })
            .eq("id", jobId);

        if (error) {
            console.log("Supabase error:", error);
            throw new Error("Failed to update MPPT job status");
        }

        return data;
    } catch (error) {
        console.log("Error updating MPPT job status:", error);
        throw new Error("Failed to update MPPT job status");
    }
}