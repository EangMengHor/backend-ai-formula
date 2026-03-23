import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptDecisionTable, mpptJobTable } from "../../tables.js";

export async function getDecisionByUserId(userId, { page = 1, limit = 10 } = {}) {
    try {
        const supabase = await getSupabaseClient();

        // Get all job IDs + scenarioIds for this user
        const { data: jobs, error: jobsError } = await supabase
            .from(mpptJobTable)
            .select("id,scenarioId")
            .eq("userId", userId);

        if (jobsError) {
            console.log("Supabase error:", jobsError);
            throw new Error("Failed to fetch job IDs for user");
        }

        if (!jobs || jobs.length === 0) {
            return { decisions: [], total: 0 };
        }

        const jobIds = jobs.map((j) => j.id);
        const scenarioMap = Object.fromEntries(jobs.map((j) => [j.id, j.scenarioId]));

        const offset = (page - 1) * limit;

        // Get total count for pagination
        const { count, error: countError } = await supabase
            .from(mpptDecisionTable)
            .select("id", { count: "exact", head: true })
            .in("jobId", jobIds);

        if (countError) {
            console.log("Supabase count error:", countError);
            throw new Error("Failed to count decisions");
        }

        // Get paginated decisions
        const { data: decisionData, error: decisionError } = await supabase
            .from(mpptDecisionTable)
            .select("id,decision,jobId")
            .in("jobId", jobIds)
            .order("id", { ascending: false })
            .range(offset, offset + limit - 1);

        if (decisionError) {
            console.log("Supabase error:", decisionError);
            throw new Error("Failed to fetch decisions");
        }

        const decisions = (decisionData || []).map((d) => ({
            decisions: d.decision,
            id: d.id,
            scenarioId: scenarioMap[d.jobId],
        }));

        return { decisions, total: count || 0 };
    } catch (error) {
        console.error("[MPPT][getDecisionByUserId] Error:", error.message);
        throw new Error("Failed to fetch decision by user ID");
    }
}
