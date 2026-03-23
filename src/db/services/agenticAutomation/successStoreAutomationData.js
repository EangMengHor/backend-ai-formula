import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function successStoreAutomationData({
  automationId,
  jobId,
  finalReport = "something went wrong",
  citations = [],
  images = [],
  timeToReadInMin = [],
  title = "-",
  hook,
}) {

  try {
    const supabaseClient = await getSupabaseClient();

    const status = "success";

    const dbEntry = await supabaseClient
      .from("automationJobs")
      .update({
        finalReport: finalReport,
        citations: citations,
        images: images,
        timeToReadInMin: timeToReadInMin,
        title: title,
        status: status,
        hook: hook,
      })
      .eq("id", jobId)
      .select("*")
      .single();
 
    return {
      job: dbEntry,
      // automation: automation,
    };
  } catch (error) {
    console.error("Error in successStoreAutomationData:", error);
    throw new Error("Failed to store automation data successfully.");
  }
}
