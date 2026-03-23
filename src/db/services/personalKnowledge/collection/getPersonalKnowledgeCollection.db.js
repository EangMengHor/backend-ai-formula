import { getSupabaseClient } from "../../../connections/connectdb.db.js";

export async function getPersonalKnowledgeCollection(collectionIds) {
    try {
        const supabaseClient = await getSupabaseClient();
        if (!collectionIds || collectionIds.length === 0) {
            throw new Error("User ID is required");
        }
        const { data, error } = await supabaseClient
            .from("personalKnowledgeCollection")
            .select("id, collectionName, created_at")
            .in("id", collectionIds);
        if (error) {
            console.error("Error fetching personal knowledge collection:", error);
            throw new Error("Error fetching personal knowledge collection: " + error.message);
        }

        return data.map(item => item.collectionName) || [];
    } catch (error) {
        console.error("Error in getPersonalKnowledgeCollection:", error);
        throw new Error("Internal server error");

    }
}