import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { SessionKnowledgeGraphTable } from "../../tables.js";

export async function createSessionKnowledgeGraph(sessionId, knowledgeGraph) {
    const supabaseClient = await getSupabaseClient();
    try {
        // 1️⃣ Delete everything for this session
        const { error: deleteError } = await supabaseClient
            .from(SessionKnowledgeGraphTable)
            .delete()
            .eq('sessionId', sessionId);

        if (deleteError) throw deleteError;   // or handle however you like

        // 2️⃣ Insert the fresh row
        const { data, error: insertError } = await supabaseClient
            .from(SessionKnowledgeGraphTable)
            .insert([
                {
                    sessionId,
                    knowledgeGraphStr: knowledgeGraph,
                },
            ]);
        if (insertError) {
            console.error("Error inserting session knowledge graph:", error);
            throw new Error(
                "Failed to insert session knowledge graph into the database."
            );
        }
        return data; // Return the inserted session knowledge graph data
    } catch (error) {
        console.error("Error inserting session knowledge graph:", error);
        throw new Error(
            "Failed to insert session knowledge graph into the database."
        );
    }
}
