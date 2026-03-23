import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { chatSession, chatTableName } from "../../tables.js";

export async function dbDeleteChatThreadChats(sessionId) {
    try {
        const supabaseClient = await getSupabaseClient()

        const { data, error } = await supabaseClient
            .from(chatTableName)
            .delete()
            .eq("session_id", sessionId)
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