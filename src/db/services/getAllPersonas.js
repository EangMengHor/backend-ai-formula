import { getKnowledgeBaseSupabaseClient } from "../connections/connectKnowledgeBase.db.js";

export async function getAllPersonas(idArray) {
  try {
    const supabaseClient = await getKnowledgeBaseSupabaseClient();
    const data = await supabaseClient
      .from("persona")
      .select("*")
      .in("sessionId", idArray);

    return data.data || [];
  } catch (error) {
    throw error; // Rethrow the error to be handled by the caller
  }
}
