import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { triggerOutput } from "../../tables.js";

export async function storeTriggerOutput({
    triggerId,
    triggerLogId,
    output,
    title = "",
    citations = [],
    images = [],
}) {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(triggerOutput)
            .insert([
                {
                    triggerId,
                    images,
                    output,
                    title,
                    citations,
                    triggerLogId
                }
            ])
            .select("*")
            .single();
        if (error) {
            console.error("Error inserting trigger output:", error);
            throw new Error("Failed to insert trigger output");
        }
        return data;
    } catch (error) {
        console.error("Error storing trigger output:", error);
        throw new Error("Failed to store trigger output");
    }
}