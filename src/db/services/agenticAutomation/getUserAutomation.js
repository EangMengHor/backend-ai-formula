import { getSupabaseClient } from "../../connectdb.db.js";

export async function getUserAutomation(userId) {
    try {
        const supabase = await getSupabaseClient();

        // Fetch automations for the given userId
        const { data, error } = await supabase
            .from("automations")
            .select("*")
            .eq("userId", userId);

        if (error) {
            console.error("Error fetching user automations:", error);
            throw new Error(`Failed to fetch user automations: ${error.message}`);
        }
        console.log("User automations fetched successfully:", data);
        return data.map(item => {
            const { cachedKnowledgeBase, ...rest } = item; // Exclude cachedKnowledgeBase from the returned data
            return rest;

        }); // Return the list of automations for the user
    } catch (error) {
        console.error("Error getting user automation:", error);
        throw new Error(`Failed to get user automation: ${error.message}`);
    }
}
