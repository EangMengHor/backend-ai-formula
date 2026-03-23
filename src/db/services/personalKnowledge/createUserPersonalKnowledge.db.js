import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function createUserPersonalKnowledgeDb(userId, collectionName) {
  try {
    const supabaseClient = await getSupabaseClient();
    const { data, error } = await supabaseClient
      .from("personalKnowledgeCollection")
      .insert([
        {
          userId,
          collectionName,
        },
      ])
      .select();

    if (error) throw error;
    return data[0];
  } catch (error) {
    console.error("Error in createKnowledgeCollectionDb:", error);
    throw error;
  }
}
