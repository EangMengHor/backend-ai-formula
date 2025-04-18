import { getSupabaseClient } from "../../connectdb.db.js";
import { interactionLogs } from "../../tables.js";

export async function StoreEachAgentRes(storeObj, sessionId) {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(interactionLogs)
            .insert({
                personaId: storeObj?.personaId || -1,
                goal: storeObj?.goal || "",
                output: storeObj?.output || "",
                conversationIdentifier: storeObj?.conversationId || -1,
                sessionId: sessionId || -1,
            })
            .select('id') // Select the 'id' field of the inserted row
            .single(); // Ensure only a single row is returned

        if (error) {
            throw error;
        }

        return data.id; // Return the ID of the inserted row
    } catch (error) {
        console.error("Error storing agent response:", error);
        throw error; // Rethrow the error to be handled by the caller
    }
}