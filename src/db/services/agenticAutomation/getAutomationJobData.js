import { getSupabaseClient } from "../../connectdb.db.js";
import { automationJobsTable } from "../../tables.js";

export async function getAutomationJobData(jobId) {
    try {
        const supabase = await getSupabaseClient();

        // Fetch the automation job data for the given jobId
        const { data, error } = await supabase
            .from(automationJobsTable)
            .select("*")
            .eq("id", jobId)
            .single();

        if (error) {
            console.error("Error fetching automation job data:", error);
            throw new Error(`Failed to fetch automation job data: ${error.message}`);
        }

        console.log("Automation job data fetched successfully:", data);
        return data; // Return the automation job data
    } catch (error) {
        console.error("Error getting automation job data:", error);
        throw new Error(`Failed to get automation job data: ${error.message}`);
    }
}