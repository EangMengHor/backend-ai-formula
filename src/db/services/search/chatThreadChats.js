import { getSupabaseClient } from "../../connections/connectdb.db.js";

function isValidUUID(uuid) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid);
}

export async function chatThreadChats(userId, searchQuery = "") {
    try {
        const supabaseClient = await getSupabaseClient();
        console.log("🔍 userId:", userId, "searchQuery:", searchQuery);

        // 1. Search histories (raw message)
        const { data: historyMatches, error: historyError } = await supabaseClient
            .from("n8n_chat_histories")
            .select("session_id, message")
            .ilike("message->>content", `%${searchQuery.trim()}%`)
            .order("created_at", { ascending: false })
            .limit(100);

        console.log("📄 historyMatches:", historyMatches);
        if (historyError) {
            console.error("❌ historyError:", historyError);
            throw historyError;
        }
        if (!historyMatches || historyMatches.length === 0) {
            console.log("⚠️ No history matches found");
            return [];
        }

        // 2. Extract content and role manually from message
        const sessionToContent = {};
        for (const row of historyMatches) {
            const sid = row.session_id?.toLowerCase().trim();
            if (!isValidUUID(sid)) continue;

            const msg = row.message || {};
            const content = typeof msg.content === "string" ? msg.content : "";
            const role = typeof msg.type === "string" ? msg.type : "unknown";

            if (!sessionToContent[sid]) {
                sessionToContent[sid] = { content, role };
            }
        }

        const sessionIds = Object.keys(sessionToContent);
        console.log("🆔 sessionIds:", sessionIds);
        if (sessionIds.length === 0) return [];

        // 3. Get chat_sessions scoped to userId
        const { data: sessions, error: sessionError } = await supabaseClient
            .from("chat_sessions")
            .select("sessionid, chatname")
            .in("sessionid", sessionIds)
            .eq("userid", userId);

        console.log("💬 sessions:", sessions);
        if (sessionError) throw sessionError;
        if (!sessions || sessions.length === 0) return [];

        // 4. Get latest message timestamp
        const { data: activityData, error: activityError } = await supabaseClient
            .from("n8n_chat_histories")
            .select("session_id, created_at")
            .in("session_id", sessionIds)
            .order("created_at", { ascending: false });

        if (activityError) throw activityError;

        const sessionToLastActive = {};
        for (const row of activityData) {
            const sid = row.session_id?.toLowerCase().trim();
            if (!sessionToLastActive[sid]) {
                sessionToLastActive[sid] = row.created_at;
            }
        }

        // 5. Merge everything
        const enrichedResults = sessions.map((s) => {
            const sid = s.sessionid.toLowerCase();
            const match = sessionToContent[sid] || {};
            return {
                sessionid: s.sessionid,
                chatname: s.chatname,
                content: match.content || "",
                role: match.role || "unknown",
                lastActive: sessionToLastActive[sid] || null
            };
        });

        console.log("✅ enrichedResults:", enrichedResults);
        return enrichedResults;
    } catch (error) {
        console.error("❌ Error in chatThreadChats:", error);
        throw new Error("Failed to search chat threads");
    }
}
