import { getKnowledgeBaseSupabaseClient } from "../connectKnowledgeBase.db.js";

export async function getAllPersonas(idArray){
    try {
        const supabaseClient = await getKnowledgeBaseSupabaseClient()
        const data = await supabaseClient
            .from('persona')
            .select('*')
            .in('sessionId', idArray)
        
            console.log(data, "data")
            return data.data || []
    } catch (error) {
        throw error; // Rethrow the error to be handled by the caller
    }
}