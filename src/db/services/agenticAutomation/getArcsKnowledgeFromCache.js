import { getSupabaseClient } from "../../connectdb.db.js";

export async function getArcsKnowledgeFromCache(automationId) {
  try {
    const supabase = await getSupabaseClient();

    // Fetch arcs knowledge data by automation ID
    const { data, error } = await supabase
      .from("automations")
      .select("*")
      .eq("id", automationId)
      .single(); // Use single() to get a single record
    if (error) {
      console.error("Error fetching arcs knowledge data:", error);
      throw new Error(`Failed to fetch arcs knsowledge data: ${error.message}`);
    }

    console.log("Arcs knowledge data fetched successfully:", data);
    return data.cachedKnowledgeBase; // Return the arcs knowledge data
  } catch (error) {
    console.error("Error getting arcs knowledge from cache:", error);
    throw new Error(
      `Failed to get arcs knowledge from cache: ${error.message}`
    );
  }
}
