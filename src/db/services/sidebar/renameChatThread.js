import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { chatSession } from "../../tables.js";

export async function renameChatThread(sessionId, newChatName) {
    try {

        const supabaseClient = await getSupabaseClient()

        const { data, error } = await supabaseClient
            .from(chatSession)
            .update({ chatname: newChatName })
            .eq("sessionid", sessionId)
            .select("*")
            .single();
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