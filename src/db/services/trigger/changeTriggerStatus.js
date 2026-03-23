import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { triggers } from "../../tables.js";

export async function changeTriggerStatus(triggerId, value) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(triggers)
            .update({
                isProcessing: value
            })
            .eq("id", triggerId)
            .select("*")
            .single()

        if (error) {
            throw new Error(`Error :${error}`)
        }

        if (!data) {
            throw new Error(`Error : data not found`)
        }

        return data;
    } catch (error) {
        console.error("Error changing trigger status:", error);
        // throw new Error(error.message || "Failed to change trigger status");
    }
}