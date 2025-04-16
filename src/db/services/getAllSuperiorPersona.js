import { getSupabaseClient } from "../connectdb.db.js";
import { getKnowledgeBaseSupabaseClient } from "../connectKnowledgeBase.db.js";
import { superiorPersonaTableName } from "../tables.js";

export async function getAllSuperiorPersona(idArray) {
    try {
        const supabaseClient = await getKnowledgeBaseSupabaseClient()
        const allSuperiorPersona = await supabaseClient
            .from(superiorPersonaTableName)
            .select('*')
            .in('route', idArray)
        console.log(allSuperiorPersona, "allSuperiorPersona")
    } catch (error) {
        throw error;

    }
}