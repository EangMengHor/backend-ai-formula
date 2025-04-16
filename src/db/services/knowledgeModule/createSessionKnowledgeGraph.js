import { getSupabaseClient } from "../../connectdb.db.js";
import { SessionKnowledgeGraphTable } from "../../tables.js";

export async function createSessionKnowledgeGraph(sessionId, knowledgeGraph) {
    const supabaseClient = await getSupabaseClient()
    try {
        const { data, error } = await supabaseClient
            .from(SessionKnowledgeGraphTable)
            .insert([
                {
                    sessionId: sessionId,
                    knowledgeGraphStr: knowledgeGraph,
                },
            ])
        if (error) {
            console.error("Error inserting session knowledge graph:", error);
            throw new Error("Failed to insert session knowledge graph into the database.");
        }
        console.log("Session knowledge graph inserted successfully:", data);
        return data; // Return the inserted session knowledge graph data
    } catch (error) {
        console.error("Error inserting session knowledge graph:", error);
        throw new Error("Failed to insert session knowledge graph into the database.");
    }
}