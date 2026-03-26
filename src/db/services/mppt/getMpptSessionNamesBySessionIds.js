import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptChatNameTable } from "../../tables.js";

export async function getMpptSessionNamesBySessionIds(sessionIds) {
    try {
        if (!sessionIds || sessionIds.length === 0) return {};
        const supabase = await getSupabaseClient();
        const { data, error } = await supabase
            .from(mpptChatNameTable)
            .select("sessionId, sessionName")
            .in("sessionId", sessionIds);

        if (error) {
            console.error("[MPPT][getMpptSessionNamesBySessionIds] Supabase error:", error.message);
            throw new Error(error.message);
        }

        const map = {};
        (data || []).forEach(row => { map[row.sessionId] = row.sessionName; });
        return map;
    } catch (error) {
        console.error("[MPPT][getMpptSessionNamesBySessionIds] Error:", error.message);
        throw new Error(error.message);
    }
}
