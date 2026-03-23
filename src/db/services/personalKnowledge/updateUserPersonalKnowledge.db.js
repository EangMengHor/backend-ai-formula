import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function updateUserPersonalKnowledgeDb(
  collectionId,
  userId,
  collectionName
) {
  try {
    const supabaseClient = await getSupabaseClient();
    const { data, error } = await supabaseClient
      .from("personalKnowledgeCollection")
      .update({ collectionName })
      .match({ id: collectionId, userId })
      .select();

    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error("Error in updateKnowledgeCollectionDb:", error);
    throw error;
  }
}
