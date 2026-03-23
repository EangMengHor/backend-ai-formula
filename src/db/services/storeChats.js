import sanitizeUnicode from "../../utils/sanitizer.js";
import { getSupabaseClient } from "../connections/connectdb.db.js";
import { chatTableName } from "../tables.js";

export async function storeChat(sessionId, chats, citations = [], cot = "", agentCitations = [], images) {
    const supabaseClient = await getSupabaseClient();

    try {
        const insertNewChat = await supabaseClient.from(chatTableName).insert([
            {
                session_id: sessionId,
                message: chats,
                citations: citations,
                cot: cot,
                agentCitations: agentCitations,
                images
            },
        ]);
        console.log(insertNewChat, "insertNewChat");
        if (insertNewChat.error) {
            console.error("Error inserting chat:", insertNewChat.error);
            throw new Error("Failed to store chat in the database.");
        } else {
            console.log("Chat stored successfully:", insertNewChat.data);
        }
    } catch (error) {
        console.error("Error storing chat:", error);
        throw error; // Rethrow the error to be handled by the caller
    }
}
