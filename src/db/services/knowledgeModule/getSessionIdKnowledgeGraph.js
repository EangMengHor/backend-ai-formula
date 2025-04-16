import { getSupabaseClient } from "../../connectdb.db.js";
import { SessionKnowledgeGraphTable } from "../../tables.js";

export async function getSessionIdKnowledgeGraph(sessionId) {
    const supabaseClient = await getSupabaseClient()
    try {
        const data = await supabaseClient
        .from(SessionKnowledgeGraphTable)
        .select("*")
        .eq('sessionId',sessionId)
        .limit(1)
        console.log("Session Knowledge Graph data retrieved successfully:", data.data);
        if(!data.data || data.data.length === 0) {
            console.warn("No session knowledge graph found for the given session ID.");
            return null; // Return null if no data is found
        }
        return data.data[0]; // Return the retrieved session knowledge graph data
    } catch (error) {
        console.error("Error retrieving session knowledge graph:", error);
        return null
    }
}