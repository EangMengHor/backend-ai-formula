import { getSupabaseClient } from "../../connectdb.db.js";

export async function markJobAsError(jobId, errorMsg = "An error occurred") {
  try {
    const supabase = await getSupabaseClient();

    // Update the job status to 'error' in the database
    const { data, error } = await supabase
      .from("automationJobs")
      .update({ status: "Error Occured", errorMessage: errorMsg })
      .eq("id", jobId)
      .select("*") // Select the updated job data
      .single(); // Use single() to get a single record
    if (error) {
      console.error("Error marking job as error:", error);
      throw new Error(`Failed to mark job as error: ${error.message}`);
    }

    console.log("Job marked as error successfully:", data);
    return data; // Return the updated job data
  } catch (error) {
    console.error("Error marking job as error:", error);
    throw new Error(`Failed to mark job as error: ${error.message}`);
  }
}
