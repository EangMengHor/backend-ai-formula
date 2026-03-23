import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { triggers } from "../../tables.js";

export async function updateNextRun(triggerId, newNextRun) {
    try {

        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(triggers)
            .update({
                nextRun: newNextRun,
            })
            .eq("id", triggerId)
            .select("*")
            .single();

        if (error) {
            console.error("Error updating next run:", error);
            throw error;
        }
        
        return data;
    } catch (error) {
        console.error("Error updating next run:", error);
        throw error;
    }
}