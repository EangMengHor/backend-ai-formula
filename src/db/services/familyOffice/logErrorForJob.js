import { getFamilyOfficeSupabaseClient } from "../../connectFamiltOffice.db.js";

export async function logErrorForJob(jobId, errorMessage) {
    try {
        const supabaseClient = await getFamilyOfficeSupabaseClient();
        const { data, error } = await supabaseClient
            .from("Jobs")
            .update({ ErrorMessage: errorMessage,isError: true })
            .eq("id", jobId);

        if (error) {
            console.error("Error logging error for job:", error);
            throw new Error("Failed to log error for the job in the database.");
        }
        return true; // Return the updated job details
    } catch (error) {
        console.error("Error logging error for job:", error);
        throw new Error("Failed to log error for the job in the database.");
    }
}