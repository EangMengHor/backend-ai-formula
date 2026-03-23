import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_persona_chats } from "../../tables.js";

export async function storeNewChat({
    humanMessage,
    aiMessage,
    jobId
}) {
    try {
        const supabase = await getSupabaseClient();

        const { data: existingChat, error: fetchError } = await supabase
            .from(MTR_persona_chats)
            .select("chats")
            .eq("id", jobId)
            .single();

        if (fetchError) {
            throw new Error(`Error fetching existing chat: ${fetchError.message}`);
        }

        const { data, error } = await supabase
            .from(MTR_persona_chats)
            .update({
                chats: [
                    ...(existingChat?.chats || []),
                    { role: "user", content: humanMessage },
                    { role: "ai", content: aiMessage }
                ]
            })
            .eq("id", jobId)
            .select()
            .single();

        if (error) {
            throw new Error(`Error updating chat instance: ${error.message}`);
        }

        return data;
    } catch (error) {
        console.error("Error storing new chat:", error);
        throw error;
    }
}