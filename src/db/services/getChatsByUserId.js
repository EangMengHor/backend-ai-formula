import { getSupabaseClient } from "../connections/connectdb.db.js";
import { chatSession } from "../tables.js";

export async function getChatsByUserId(userId) {
    try {

        const supabaseClient = await getSupabaseClient();

        const { data: chats, error } = await supabaseClient
            .from(chatSession)
            .select("sessionid, created_at")
            .eq("userid", userId)
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Error retrieving chats by user ID:", error);
            throw new Error("Failed to retrieve chats by user ID from the database.");
        }

        return chats;
    } catch (error) {

        console.error("Error in getChatsByUserId:", error);
        throw new Error("Failed to get chats by user ID");

    }
}