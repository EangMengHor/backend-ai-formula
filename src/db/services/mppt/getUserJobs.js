import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptJobTable } from "../../tables.js";

export async function getUserJobsDb(userId) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(mpptJobTable)
            .select("id,sessionId,status,created_at")
            .eq("userId", userId)
            .order("created_at", { ascending: false });

        if (error) {
            console.error("[MPPT][getUserJobs] Supabase error:", error.message);
            throw new Error("Database query failed: " + error.message);
        }

        return data || [];
    } catch (error) {
        console.error("[MPPT][getUserJobs] Error:", error.message);
        throw new Error("Failed to get user MPPT jobs: " + error.message);
    }
}