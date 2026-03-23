import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function deleteUserPersonalKnowledgeDb(collectionId, userId) {
  try {
    const supabaseClient = await getSupabaseClient();
    const { data, error } = await supabaseClient
      .from("personalKnowledgeCollection")
      .delete()
      .match({ id: collectionId, userId });

    if (error) throw error;
    return true;
  } catch (error) {
    console.error("Error in deleteKnowledgeCollectionDb:", error);
    throw error;
  }
}
