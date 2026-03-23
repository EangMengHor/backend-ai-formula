import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function getUserPersonalKnowledgeFiles(userId) {
  try {
    if (!userId) {
      throw new Error("userId is required");
    }

    const supabaseClient = await getSupabaseClient();

    const { data, error } = await supabaseClient
      .from("personalknowledgefiles")
      .select("*")
      .eq("userid", userId)
      .order("createdat", { ascending: false });

    if (error) {
      console.error("Error fetching user files:", error);
      throw new Error("Failed to fetch user files");
    }

    return data;
  } catch (error) {
    console.error("Error in getUserPersonalKnowledgeFiles:", error);
    throw error;
  }
}
