import { getSupabaseClient } from "../../connectdb.db.js";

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
    console.log({
        automationId,
        jobId,
        finalReport,
        citations,
        images,
        timeToReadInMin,
        title,
    })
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
        // const automation = await supabaseClient
        //     .from("automations")
        //     .update({
        //         nextRun: nextRun,
        //         lastRun: lastRun,
        //     })
        //     .eq("id", automationId)
        //     .select("*")
        //     .single();
        console.log({
            job: dbEntry,
            // automation: automation,
        })
        return {
            job: dbEntry,
            // automation: automation,
        };
    } catch (error) {
        console.error("Error in successStoreAutomationData:", error);
        throw new Error("Failed to store automation data successfully.");
    }
}
