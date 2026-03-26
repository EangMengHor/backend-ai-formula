import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptChatNameTable } from "../../tables.js";

export async function getSessionNameBySessionId(sessionId) {
    try {

        const supabase = await getSupabaseClient();
        const { data, error } = await supabase
            .from(mpptChatNameTable)
            .select("*")
            .eq("sessionId", sessionId)
            .single();

        if (error) {
            if (error.code === "PGRST116") {
                console.warn(`[MPPT][getSessionNameBySessionId] No session name found for sessionId: ${sessionId}`);
                return null;
            }
            console.error("[MPPT][getSessionNameBySessionId] Supabase error:", error.message);
            throw new Error(error.message);
        }

        return data ? data.sessionName : null;
    } catch (error) {
        console.error("[MPPT][getSessionNameBySessionId] Error:", error.message);
        throw new Error(error.message);
    }
}