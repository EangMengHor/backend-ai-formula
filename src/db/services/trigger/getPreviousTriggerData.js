import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { triggerExecutionLogs } from "../../tables.js";

export async function getPreviousTriggerData(triggerId) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(triggerExecutionLogs)
            .select("*")
            .eq("triggerId", triggerId)
            .eq("istriggered", true)
            .order("id", { ascending: false })
            .limit(1)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                // No rows found - return null instead of throwing error
                console.log(`No previous triggered entries found for trigger ${triggerId}`);
                return null;
            }
            throw error;
        }

        console.log(`Found previous triggered entry for trigger ${triggerId}:`, data?.createdAt);
        return data;

    } catch (error) {
        console.error("Error fetching previous trigger data:", error);
        throw new Error(`Failed to fetch previous trigger data: ${error.message}`);
    }
}