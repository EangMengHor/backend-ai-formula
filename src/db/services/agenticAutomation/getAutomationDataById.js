import { getSupabaseClient } from "../../connectdb.db.js";

export async function getAutomationDataById(automationId) {
  try {
    const supabase = await getSupabaseClient();

    // Fetch automation data by ID
    const { data, error } = await supabase
      .from("automations")
      .select("*")
      .eq("id", automationId)
      .single(); // Use single() to get a single record

    if (error) {
      console.error("Error fetching automation data:", error);
      throw new Error(`Failed to fetch automation data: ${error.message}`);
    }

    console.log("Automation data fetched successfully:", data);
    return data; // Return the automation data
  } catch (error) {
    console.error("Error getting automation data by ID:", error);
    throw new Error(`Failed to get automation data by ID: ${error.message}`);
  }
}
