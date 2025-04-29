import { getFamilyOfficeSupabaseClient } from "../../connectFamiltOffice.db.js";

export async function storeAgenticSimulation(jobId,simulationStr,finalReport=""){
    try {
        const supabaseClient = await getFamilyOfficeSupabaseClient()
        const { data, error } = await supabaseClient
            .from("Jobs")
            .update({
                agenticSimulation: JSON.stringify(simulationStr),
                finalReport: finalReport,
            })
            .eq("id", jobId) 
            .select("*")
            .single(); 

        if (error) {
            console.error("Error storing agentic simulation:", error);
            throw new Error("Failed to store agentic simulation in the database.");
        }
        return data; // Return the stored agentic simulation details
    } catch (error) {
        console.error("Error storing agentic simulation:", error);
        throw new Error("Failed to store agentic simulation in the database.");
        
    }
}