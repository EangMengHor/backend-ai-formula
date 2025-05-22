import { getSupabaseClient } from "../../connectdb.db.js";
import { userSavedWorkflow } from "../../tables.js";

export async function getWorkflowById(workflowId) {
    try {
        const supabaseClient = await getSupabaseClient();
        // Query the userSavedWorkflow table for the workflow by ID
        const { data: workflowData, error: fetchError } = await supabaseClient
            .from(userSavedWorkflow)
            .select("*")
            .eq("id", workflowId)
            .single();
        if (fetchError) {
            console.error("Error retrieving workflow data:", fetchError);
            throw new Error("Failed to retrieve workflow data from the database.");
        }
        return workflowData.personaList;
    } catch (error) {

        console.error("Error in getWorkflowById:", error);
        throw new Error("Failed to retrieve workflow by ID");

    }
}