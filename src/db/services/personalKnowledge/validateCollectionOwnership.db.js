import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function validateCollectionOwnership(collectionId, userId) {
  try {
    const supabaseClient = await getSupabaseClient();
    const { data, error } = await supabaseClient
      .from("personalKnowledgeCollection")
      .select("*")
      .match({ id: collectionId, userId })
      .single();

    if (error) throw error;
    return data !== null;
  } catch (error) {
    console.error("Error in validateCollectionOwnership:", error);
    throw error;
  }
}
