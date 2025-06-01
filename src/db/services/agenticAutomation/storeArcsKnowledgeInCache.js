import { getSupabaseClient } from "../../connectdb.db.js";

export async function storeArcsKnowledgeInCache(automationId, knowledgeObj) {
  try {
    const supabase = await getSupabaseClient();

    // update autonmation by with new knowledgeObj
    const { data, error } = await supabase
      .from("automations")
      .update({ cachedKnowledgeBase: knowledgeObj })
      .eq("id", automationId)
      .select("*") // Select the updated automation data
      .single(); // Use single() to get a single record
    if (error) {
      console.error("Error storing ARCS knowledge in cache:", error);
      throw new Error(
        `Failed to store ARCS knowledge in cache: ${error.message}`
      );
    }

    console.log("ARCS knowledge stored in cache successfully:", data);
    return data; // Return the updated automation data with cached knowledge
  } catch (error) {
    console.error("Error storing ARCS knowledge in cache:", error);
    throw new Error(
      `Failed to store ARCS knowledge in cache: ${error.message}`
    );
  }
}
