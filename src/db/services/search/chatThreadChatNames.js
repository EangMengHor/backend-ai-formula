import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { chatSession } from "../../tables.js";

export async function chatThreadChatName(userId, searchQuery = "") {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(chatSession)
            .select("id, chatname, sessionid, created_at")
            .eq("userid", userId)
            .ilike("chatname", `%${searchQuery.trim()}%`)
            .order("created_at", { ascending: false })
            .limit(100);

        if (error) {
            console.error("Supabase error:", error);
            throw new Error("Database query failed");
        }

        return data;
    } catch (error) {
        console.error("Error in chatThreadChatName:", error);
        throw new Error("Failed to search chat threads");
    }
}
