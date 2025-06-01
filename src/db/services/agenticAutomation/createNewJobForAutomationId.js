import { getSupabaseClient } from "../../connectdb.db.js";

export async function createNewJobForAutomationId(automationId) {
  try {
    const supabase = await getSupabaseClient();

    // Insert a new job for the given automation ID
    const { data, error } = await supabase
      .from("automationJobs")
      .insert([{ automationId: automationId }])
      .select("*") // Select the inserted job data
      .single(); // Use single() to get a single record

    if (error) {
      console.error("Error creating new job:", error);
      throw new Error(`Failed to create new job: ${error.message}`);
    }

    console.log("New job created successfully:", data);
    return data; // Return the newly created job data
  } catch (error) {
    console.error("Error creating new job for automation ID:", error);
    throw new Error(
      `Failed to create new job for automation ID: ${error.message}`
    );
  }
}
