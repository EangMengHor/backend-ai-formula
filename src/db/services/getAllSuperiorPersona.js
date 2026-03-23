import { getSupabaseClient } from "../connections/connectdb.db.js";
import { getKnowledgeBaseSupabaseClient } from "../connections/connectKnowledgeBase.db.js";
import { superiorPersonaTableName } from "../tables.js";

export async function getAllSuperiorPersona(idArray) {
  try {
    const supabaseClient = await getKnowledgeBaseSupabaseClient();
    const allSuperiorPersona = await supabaseClient
      .from(superiorPersonaTableName)
      .select("route")
      .in("id", idArray);
    return allSuperiorPersona.data || [];
  } catch (error) {
    throw error;
  }
}
