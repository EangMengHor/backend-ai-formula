import { getFamilyOfficeSupabaseClient } from "../../connectFamiltOffice.db.js";

const defaultLoader = [
    { "name": "File Upload", "isDone": false },
    { "name": "Workflow Decomposition & Agent Generation", "isDone": false },
    { "name": "Agentic Simulation", "isDone": false },
    { "name": "Final Report Generation", "isDone": false }
]

export async function updateJobLoader(jobId, levelCompleted) {
    try {
        const supabaseClient = await getFamilyOfficeSupabaseClient();
        const { data, error } = await supabaseClient
            .from("Jobs")
            .update({ progress: defaultLoader.map((item,index)=>{
                if(index < levelCompleted) {
                    return { ...item, isDone: true };
                }
                return item;
            }) })
            .eq("id", jobId)
            .select("*") // Select the updated job details
            .single();

        if (error) {
            console.error("Error updating job loader:", error);
            throw new Error("Failed to update job loader in the database.");
        }
        return data; // Return the updated job details
    } catch (error) {
        console.error("Error updating job loader:", error);
        throw new Error("Failed to update job loader in the database.");
    }

}