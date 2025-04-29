import { getFamilyOfficeSupabaseClient } from "../../connectFamiltOffice.db.js";

export async function getJobDetails(jobId){
    try {
        const supabaseClient = await getFamilyOfficeSupabaseClient()
        const { data, error } = await supabaseClient
            .from("Jobs")
            .select("*")
            .eq("id", jobId)
            .single(); // Assuming jobId is unique and we want a single record

        if (error) {
            console.error("Error fetching job details:", error);
            throw new Error("Failed to fetch job details from the database.");
        }
        return data; // Return the fetched job details
    } catch (error) {
        console.error("Error fetching job details:", error);
        throw new Error("Failed to fetch job details from the database.");  
    }
}