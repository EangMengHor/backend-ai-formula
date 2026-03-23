import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { chatSession, chatTableName, sessionKnowledgeGraph } from "../../tables.js";

export async function dbDeleteSessionKnowledge(sessionId) {
    try {
        const supabaseClient = await getSupabaseClient()

        const { data, error } = await supabaseClient
            .from(sessionKnowledgeGraph)
            .delete()
            .eq("sessionId", sessionId)
            .select("*")
        // Check for errors or if no data was returned
        if (error || !data) {
            console.error("Error updating chat thread name:", error);
            throw new Error(error.message || "Failed to update chat thread name");
        }
        return data;
    } catch (error) {

        console.error("Error renaming chat thread:", error);
        throw new Error(error?.message || "Internal Server Error");

    }
}