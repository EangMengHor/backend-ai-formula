import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptJobTable, mpptBranchesTable, mpptDecisionTable, mpptErrorLogsTable } from "../../tables.js";

export async function deleteMpptSessionDb({ sessionId, userId }) {
    const supabase = await getSupabaseClient();

    const { data: jobs, error: jobFetchError } = await supabase
        .from(mpptJobTable)
        .select("id")
        .eq("sessionId", sessionId)
        .eq("userId", userId);

    if (jobFetchError) throw new Error("Failed to fetch jobs for session");
    if (!jobs || jobs.length === 0) throw new Error("No jobs found for this session and user");

    const jobIds = jobs.map((j) => j.id);

    await Promise.all([
        supabase.from(mpptBranchesTable).delete().in("jobId", jobIds),
        supabase.from(mpptDecisionTable).delete().in("jobId", jobIds),
        supabase.from(mpptErrorLogsTable).delete().in("jobId", jobIds),
    ]);

    const { error: deleteError } = await supabase
        .from(mpptJobTable)
        .delete()
        .eq("sessionId", sessionId)
        .eq("userId", userId);

    if (deleteError) throw new Error("Failed to delete jobs");
}
