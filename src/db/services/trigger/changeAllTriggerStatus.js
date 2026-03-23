import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { triggers } from "../../tables.js";

export async function changeAllTriggerStatus(value) {
    try {
        const supabase = await getSupabaseClient()
        const { data, error } = await supabase
            .from(triggers)
            .update({ isProcessing: value })
            .neq("id", 0)
        if (error) {
            throw error
        }
        return data
    } catch (error) {
        console.error("Error changing trigger status:", error);
        // throw error;
    }
}

