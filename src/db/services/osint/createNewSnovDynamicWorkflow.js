import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { osintSnovDynamicWorkflowTable } from "../../tables.js";

export async function createNewSnovDynamicWorkflow(workflow = {}) {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(osintSnovDynamicWorkflowTable)
            .insert({
                workflow: workflow,
                isError: false,
                errorReason: "process started"
            })
            .single() // Use single() to get a single object back
            .select();
        if (error) {
            console.error("Error creating new Snov Dynamic Workflow:", error);
            throw new Error("Failed to create new Snov Dynamic Workflow");
        }
        return data.id;
    } catch (error) {
        console.error("Error creating new Snov Dynamic Workflow:", error);
        throw new Error("Failed to create new Snov Dynamic Workflow", error.message);
    }
}