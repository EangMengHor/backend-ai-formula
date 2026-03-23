import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function getUserPersonalKnowledgeDb(userId) {
  try {
    const supabaseClient = await getSupabaseClient();
    const { data, error } = await supabaseClient
      .from("personalKnowledgeCollection")
      .select("*")
      .eq("userId", userId);

    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Error in getUserKnowledgeBlockDb:", error);
    throw error;
  }
}
