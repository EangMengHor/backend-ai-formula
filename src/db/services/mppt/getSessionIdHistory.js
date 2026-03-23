import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptBranchesTable, mpptJobTable } from "../../tables.js";

export async function getSessionidHistory(sessionId) {
    try {
        const supabase = await getSupabaseClient();

        const { data: jobs, error } = await supabase
            .from(mpptJobTable)
            .select("id,prompt,answer,scenarioId,created_at,status")
            .eq("sessionId", sessionId)
            .order("created_at", { ascending: true });

        if (error) {
            console.error("[MPPT][getSessionidHistory] Supabase error:", error.message);
            throw new Error("Database query failed: " + error.message);
        }

        if (!jobs || jobs.length === 0) {
            return [];
        }

        const jobIds = jobs.map((item) => item.id);
        const { data: allBranches, error: branchError } = await supabase
            .from(mpptBranchesTable)
            .select("id,jobId,generalContent,status,phase,title,goal,created_at")
            .in("jobId", jobIds)
            .order("created_at", { ascending: true });

        if (branchError) {
            console.error("[MPPT][getSessionidHistory] Supabase branches error:", branchError.message);
            throw new Error("Database query failed for branches: " + branchError.message);
        }

        const branchesByJobId = new Map();
        for (const branch of allBranches || []) {
            if (!branchesByJobId.has(branch.jobId)) {
                branchesByJobId.set(branch.jobId, []);
            }
            branchesByJobId.get(branch.jobId).push(branch);
        }

        return jobs.map((job) => {
            const jobBranches = branchesByJobId.get(job.id) || [];

            const phaseMap = new Map();
            for (const branch of jobBranches) {
                const key = branch.phase;
                if (!phaseMap.has(key)) {
                    phaseMap.set(key, []);
                }
                phaseMap.get(key).push(branch);
            }

            const branches = [...phaseMap.entries()]
                .sort((a, b) => Number(a[0]) - Number(b[0]))
                .map(([, branchForPhase]) => {
                    const branchWithGeneralContent = branchForPhase.find(
                        (branch) => typeof branch.generalContent === "string" && branch.generalContent.trim().length > 0,
                    );

                    if (branchWithGeneralContent) {
                        return branchWithGeneralContent.generalContent;
                    }

                    return branchForPhase.map(({ id, status, phase, title, goal }) => ({
                        id,
                        status,
                        phase,
                        title,
                        goal,
                    }));
                });

            return {
                ...job,
                branches,
            };
        });
    } catch (error) {
        console.error("[MPPT][getSessionidHistory] Error:", error.message);
        throw new Error("Failed to get sessionId history: " + error.message);
    }
}