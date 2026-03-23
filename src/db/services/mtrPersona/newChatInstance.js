import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_persona_chats } from "../../tables.js";

export async function newChatInstance({
    personaId,
    userId,
    sessionId,
    formData
}) {
    try {
        const supabase = await getSupabaseClient();
        const { data, error } = await supabase
            .from(MTR_persona_chats)
            .insert([
                {
                    chats: [],
                    userId: userId,
                    personaId: personaId,
                    formData: formData,
                    sessionId: sessionId
                }
            ])
            .select()
            .single();


        if (error) {
            throw new Error(`Error creating new chat instance: ${error.message}`);
        }
        return data;
    } catch (error) {

        throw error;

    }
}