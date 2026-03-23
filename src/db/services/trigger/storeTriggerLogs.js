import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { triggerExecutionLogs } from "../../tables.js";

export async function storeTriggerLogs(triggerId, logs, isTriggered = false) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(triggerExecutionLogs)
            .insert([
                {
                    triggerId: triggerId,
                    action: logs,
                    istriggered: isTriggered ? true : (logs.find(log => log.isTriggered) ? true : false)
                }
            ])
            .select("*")
            .single();

        if (error) {
            console.error("Error inserting trigger logs:", error);
            throw new Error("Failed to insert trigger logs");
        }

        return data;

    } catch (error) {

        console.error("Error storing trigger logs:", error);
        throw new Error("Failed to store trigger logs");
    }


}