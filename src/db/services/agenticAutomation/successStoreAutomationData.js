import { getSupabaseClient } from "../../connectdb.db.js";

export async function successStoreAutomationData({
    automationId,
    jobId,
    finalReport = "something went wrong",
    citations = [],
    images = [],
    timeToReadInMin = [],
    title = "-",
    nextRun
}) {
    try {
        const supabaseClient = await getSupabaseClient();

        const lastRun = new Date();
        nextRun = new Date(lastRun); // Set nextRun to lastRun
        nextRun.setDate(nextRun.getDate() + 1); // Increase nextRun by 1 day
        const status = "success"

        const dbEntry = await supabaseClient
            .from("automationJobs")
            .update({
                finalReport: finalReport,
                citations: citations,
                images: images,
                timeToReadInMin: timeToReadInMin,
                title: title,
                status: status
            })
            .eq("id", jobId)
            .select("*")
            .single()
        const automation = await supabaseClient
            .from("automations")
            .update({
                nextRun: nextRun,
                lastRun: lastRun
            })
            .eq("id", automationId)
            .select("*")
            .single()
        return {
            job: dbEntry,
            automation: automation
        }

    } catch (error) {
        console.error("Error in successStoreAutomationData:", error);
        throw new Error("Failed to store automation data successfully.");
    }
}