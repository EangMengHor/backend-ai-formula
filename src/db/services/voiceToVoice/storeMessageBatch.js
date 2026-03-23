import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { chatTableName } from "../../tables.js";

export async function storeMessageBatch(sessionId, messageChunks) {
    try {
        const supabaseClient = await getSupabaseClient();
        const preProcessedchats = messageChunks.map((chunk) => ({
            session_id: sessionId,
            message: {
                type: chunk?.role || "ai",
                content: chunk?.content || ""
            }
        }))
        const { data: storedData, error } = await supabaseClient
            .from(chatTableName)
            .insert(preProcessedchats)
            .select("*");
        if (error) {
            console.error("Error storing message batch:", error);
            throw new Error("Failed to store message batch");
        }
        console.log("Message batch stored successfully:", storedData);
        return storedData;
    } catch (error) {
        console.error("Error storing message batch:", error);
        throw new Error("Failed to store message batch");
    }
}