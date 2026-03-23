import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { osintSnovDynamicWorkflowTable } from "../../tables.js";

export async function osintSnovDynamicWorkflow(id, workflow = {}, isError, errorReason = "process stopped") {
    try {
        const supabaseClient = await getSupabaseClient();
        console.log("Storing  Data in osintSnovDynamicWorkflow with ID:", id, "Workflow:", workflow, "isError:", isError, "errorReason:", errorReason);
        const { data, error } = await supabaseClient
            .from(osintSnovDynamicWorkflowTable)
            .update({
                workflow: workflow,
                isError: isError,
                errorReason: errorReason
            })
            .eq("id", id)
            .select();
        if (error) {
            console.error("Error in osintSnovDynamicWorkflow:", error);
            throw new Error("Failed to update Snov Dynamic Workflow");
        }
        if (data.length === 0) {
            throw new Error("No Snov Dynamic Workflow found with the given ID");
        }
        return data[0].id;
    } catch (error) {
        console.error("Error in osintSnovDynamicWorkflow:", error);
        throw new Error("Failed to process Snov Dynamic Workflow");
    }
}