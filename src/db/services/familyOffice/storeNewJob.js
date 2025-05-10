import { getFamilyOfficeSupabaseClient } from "../../connectFamiltOffice.db.js";

export async function storeNewJob(sessionId, workflowId, userId) {
    if (!sessionId || !workflowId || !userId) {
        throw new Error("sessionId, workflowId and userId are required.");
    }
    try {
        const supabaseClient = await getFamilyOfficeSupabaseClient();
        if (!supabaseClient) {
            console.error("Supabase client initialization failed. Please check your connection settings.");
            throw new Error("Supabase client is not initialized.");
        }

        const data = await supabaseClient
            .from("Jobs")
            .insert({
                sessionId: sessionId,
                workflowId: workflowId,
                userId: userId,
            })
            .select('id') // Select the 'id' field of the inserted row
            .single(); // Ensure only a single row is returned
        console.log("Data from supabase", data)
        if (!data || data.error) {
            throw error;
        }
        return data
    } catch (error) {
        console.error("Error storing new job:", error);
        throw error; // Rethrow the error to be handled by the caller
    }
}