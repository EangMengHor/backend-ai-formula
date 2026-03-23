import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_persona_chats } from "../../tables.js";

export async function getSessionChats(sessionId) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(MTR_persona_chats)
            .select("chats")
            .eq("sessionId", sessionId)
            .single();
        if (error) {
            throw new Error(`Error fetching session chats: ${error.message}`);
        }

        return data?.chats;
    } catch (error) {
        throw error;
    }
}