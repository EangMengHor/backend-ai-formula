import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { triggers } from "../../tables.js";

export async function deleteTriggerService(triggerId) {
    try {

        const supabase = await getSupabaseClient()

        const { data, error } = await supabase
            .from(triggers)
            .delete()
            .eq("id", triggerId)

        if (error) {
            console.error("Error deleting trigger:", error);
            throw new Error("Internal Server Error");
        }

        return data;

    } catch (error) {

        console.error("Error deleting trigger:", error);
        throw new Error("Internal Server Error");
    }
}