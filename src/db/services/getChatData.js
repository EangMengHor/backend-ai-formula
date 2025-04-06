import { getSupabaseClient } from "../connectdb.db.js";
import { chatTableName } from "../tables.js";

export async function getChatData(sessionId){
    try {
        const supabaseClient = await getSupabaseClient()
        const { data, error } = await supabaseClient
            .from(chatTableName)
            .select('*')
            .eq('session_id', sessionId);
        if (error) {
            console.error("Error retrieving chat data:", error);
            throw new Error("Failed to retrieve chat data from the database.");
        }
        console.log("Chat data retrieved successfully:", data);
        return data; // Return the retrieved chat data
    } catch (error) {
        console.error("Error retrieving chat data:", error);
        throw new Error("Failed to retrieve chat data from the database.");
        
    }
}