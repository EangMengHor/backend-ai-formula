import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptBranchesTable, mpptDecisionTable, mpptJobTable } from "../../tables.js";

export async function getMpptJob(jobId, isVerbose = false) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(mpptJobTable)
            .select("id,created_at,userId,sessionId,status,answer,scenarioId,prompt")
            .eq("id", jobId)
            .single();

        if (error) {
            console.log("Supabase error:", error);
            throw new Error("Failed to fetch MPPT job");
        }

        if (!data || data.length === 0) {
            throw new Error("MPPT job not found");
        }

        const branches = await supabase
            .from(mpptBranchesTable)
            .select(isVerbose ? "id,status,phase,title,goal,generalContent,result" : "id,status,phase,title,goal,generalContent")
            .eq("jobId", jobId);

        if (branches.error) {
            console.log("Supabase error fetching branches:", branches.error);
            throw new Error("Failed to fetch MPPT job branches");
        }


        const decision = await supabase
            .from(mpptDecisionTable)
            .select("decision,id")
            .eq("jobId", jobId);

        if (decision.error) {
            console.log("Supabase error fetching decisions:", decision.error);
            throw new Error("Failed to fetch MPPT job decisions");
        }
        const result = {
            ...data,
            branches: branches.data,
            decisions: decision.data.map(i => i.decision), // Extract just the decision text
            fullDecisions: decision.data // Keep the full decision objects for download
        }
        console.log(result, "polling .....")
        return result;
    } catch (error) {

        console.error("Error fetching MPPT job:", error);
        throw new Error("Failed to fetch MPPT job");

    }
}