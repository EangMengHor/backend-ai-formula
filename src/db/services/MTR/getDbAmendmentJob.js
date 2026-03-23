import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { amendments } from "../../tables.js";

export async function getDbAmendmentJob(sessionId) {
    try {

        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(amendments)
            .select("*")
            .eq("sessionId", sessionId)

        if (error) {
            console.error("Error fetching amendment job:", error);
            throw new Error("Failed to fetch amendment job");
        }

        return data?.[0] || null;
    } catch (error) {

        console.error("Error fetching amendment job:", error);
        throw new Error("Failed to fetch amendment job");
    }
}
