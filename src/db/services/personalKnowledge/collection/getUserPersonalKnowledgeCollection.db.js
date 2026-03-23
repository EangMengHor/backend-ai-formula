import { getSupabaseClient } from "../../../connections/connectdb.db.js";

export async function getUserPersonalKnowledgeCollection(req, res) {
  try {
    const { userId } = req.params;
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    const supabaseClient = await getSupabaseClient();
    const { data, error } = await supabaseClient
      .from("personalKnowledgeCollection")
      .select("id, collectionName, created_at")
      .eq("userId", userId);

    if (error) {
      console.error("Error fetching personal knowledge collection:", error);
      return res.status(500).json({
        error: "Error fetching personal knowledge collection",
        details: error.message,
      });
    }

    return res.status(200).json(data);
  } catch (error) {
    console.error("Error in getUserPersonalKnowledgeCollection:", error);
    return res
      .status(500)
      .json({ error: "Internal server error", details: error.message });
  }
}
