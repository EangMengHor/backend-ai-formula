import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { knowledgenamespaces } from "../../tables.js";

export async function deleteChatThreadFileNamespace(sessionId) {
    try {

        const supabaseClient = await getSupabaseClient()

        const { data, error } = await supabaseClient
            .from(knowledgenamespaces)
            .delete()
            .eq("sessionid", sessionId)
            .select("*")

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