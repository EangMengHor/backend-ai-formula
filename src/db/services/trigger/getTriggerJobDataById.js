import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { triggerExecutionLogs, triggerOutput } from "../../tables.js";

export async function getTriggerJobDataById(triggerOutputId) {
    try {
        const supabase = await getSupabaseClient();

        // Step 1: fetch triggerOutput row by its ID
        const { data, error } = await supabase
            .from(triggerOutput)
            .select("*")
            .eq("id", triggerOutputId)
            .single();

        if (error) {
            console.error("Error fetching trigger output:", error);
            throw new Error("Internal Server Error");
        }

        if (!data) throw new Error("Trigger output not found");

        const triggerLogId = data.triggerLogId;
        console.log("triggerLogId:", triggerLogId);

        // Step 2: fetch triggerExecutionLogs row by its ID
        const { data: log, error: logError } = await supabase
            .from(triggerExecutionLogs)
            .select("*")
            .eq("id", triggerLogId) 
            .single();

        if (logError) {
            console.error("Error fetching trigger log data:", logError);
            throw new Error("Internal Server Error");
        }

        if (!log) throw new Error("Trigger log not found");

        // Step 3: merge & return
        return { ...data, ...log };
    } catch (error) {
        console.error("Error fetching trigger job data by ID:", error);
        throw new Error("Internal Server Error");
    }
}
