import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { triggers, triggerOutput } from "../../tables.js";

export async function getAllJobs(userId) {
    try {
        const supabase = await getSupabaseClient();

        // Step 1: get all triggers for this user
        const { data: triggerRows, error: triggerError } = await supabase
            .from(triggers)
            .select("*")
            .eq("userId", userId)
            .order("createdAt", { ascending: false });

        if (triggerError) {
            console.error("Error fetching triggers:", triggerError);
            throw new Error("Error fetching jobs");
        }

        if (!triggerRows || triggerRows.length === 0) {
            return [];
        }

        const triggerIds = triggerRows.map(t => t.id);

        // Step 2: get outputs for those triggers
        const { data: outputRows, error: outputError } = await supabase
            .from(triggerOutput)
            .select("*")
            .in("triggerId", triggerIds)
            .order("id", { ascending: false });

        if (outputError) {
            console.error("Error fetching trigger outputs:", outputError);
            throw new Error("Error fetching jobs");
        }

        return outputRows.map(output => {
            const trigger = triggerRows.find(t => t.id === output.triggerId);
            delete output.output
            return {
                ...output,
                type: trigger ? trigger.type : "Unknown Type"
            };
        });
    } catch (error) {
        console.error("Error fetching all jobs:", error);
        throw new Error("Internal Server Error");
    }
}
