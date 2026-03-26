import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptChatNameTable } from "../../tables.js";

export async function createNewSessionName(sessionId, sessionName) {
    try {
        const supabase = await getSupabaseClient();
        const { data, error } = await supabase
            .from(mpptChatNameTable)
            .insert({ sessionId, sessionName })
            .select()
            .single();
        if (error) {
            console.error("[MPPT][createNewSessionName] Supabase error:", error.message);
            throw new Error(error.message);
        }
        return data;
    } catch (error) {
        console.error("[MPPT][createNewSessionName] Error:", error.message);
        throw new Error(error.message);
    }
}