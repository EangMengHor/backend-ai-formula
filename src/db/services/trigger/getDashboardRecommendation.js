import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function getDashboardRecommendataion(userId) {
    try {
        const supabase = await getSupabaseClient();

        // Step 1: get all trigger IDs that belong to this user
        const { data: triggers, error: triggerError } = await supabase
            .from("triggers")
            .select("id")
            .eq("userId", userId);

        if (triggerError) {
            console.error("Error fetching triggers:", triggerError);
            throw new Error("Error fetching user triggers");
        }

        if (!triggers || triggers.length === 0) {
            return []; // no triggers for this user
        }

        const triggerIds = triggers.map(t => t.id);

        // Step 2: get latest triggerOutput where images not empty
        const { data: outputs, error: outputError } = await supabase
            .from("triggerOutput")
            .select("id, triggerId, images, title, citations, triggerLogId") // everything except output
            .in("triggerId", triggerIds)
            .not("images", "eq", "{}")          // <-- empty Postgres array literal
            .order("id", { ascending: false })
            .limit(2);                          // adjust count as needed

        if (outputError) {
            console.error("Error fetching trigger outputs:", outputError);
            throw new Error("Error fetching dashboard recommendations");
        }

        return outputs;
    } catch (error) {
        console.error("Error fetching dashboard recommendations:", error);
        throw new Error("Internal Server Error");
    }
}
