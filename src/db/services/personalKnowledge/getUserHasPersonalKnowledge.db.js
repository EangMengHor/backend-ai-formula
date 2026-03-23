import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function getUserHasPersonalKnowledge(userId) {
  try {
    const supabaseClient = await getSupabaseClient();

    // Query the personalknowledgefiles table for the user's files
    const { count, error } = await supabaseClient
      .from("personalknowledgefiles")
      .select("*", { count: "exact", head: true })
      .eq("userid", userId);

    if (error) {
      console.error("Error checking personal knowledge files:", error);
      throw new Error("Failed to check personal knowledge files");
    }

    return count > 0;
  } catch (error) {
    console.error("Error in getUserHasPersonalKnowledge:", error);
    throw error;
  }
}
