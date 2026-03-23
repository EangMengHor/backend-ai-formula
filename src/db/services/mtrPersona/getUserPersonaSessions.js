import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_persona_chats } from "../../tables.js";

export async function getUserPersonaSession(userId) {
    try {
        const supabase = await getSupabaseClient();
        const { data, error } = await supabase
            .from(MTR_persona_chats)
            .select("created_at,id,sessionId")
            .eq("userId", userId)
            .order("created_at", { ascending: false });

        if (error) {
            throw new Error(`Error fetching user persona sessions: ${error.message}`);
        }
        return data;
    } catch (error) {
        throw error;
    }
}