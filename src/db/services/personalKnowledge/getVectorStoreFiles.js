import { getSupabaseClient } from "../../connections/connectdb.db.js"
import { personalKnowledgeFiles } from "../../tables.js"

export async function getVectorStoreFile(collectionId) {
    try {
        const supabaseClient = await getSupabaseClient()
        const { data, error } = await supabaseClient
            .from(personalKnowledgeFiles)
            .select("*")
            .eq("collectionId", typeof collectionId === "string" ? Number(collectionId) : collectionId)
        if (error) {
            console.error("error getting vector store file" + error.message)
            throw new Error(error.message)
        }

        return data;
    } catch (error) {
        console.error("error getting vector store file" + error.message)
        throw new Error(error.message)
    }
}