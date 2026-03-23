import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { osintSnovDynamicWorkflowTable } from "../../tables.js";

export async function getOsintSnovWorkflow(workflowId) {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(osintSnovDynamicWorkflowTable)
            .select("*")
            .eq("id", workflowId)
            .single();

        if (error) {
            console.error("Error fetching Snov Dynamic Workflow:", error);
            throw new Error("Failed to fetch Snov Dynamic Workflow");
        }

        if (!data) {
            throw new Error(`No Snov Dynamic Workflow found with ID: ${workflowId}`);
        }

        return data.workflow;
    } catch (error) {
        console.error("Error in osintSnovDynamicWorkflow:", error);
        throw new Error("Failed to process Snov Dynamic Workflow");
    }
}