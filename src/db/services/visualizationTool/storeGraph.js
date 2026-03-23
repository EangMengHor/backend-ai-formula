import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { visualization } from "../../tables.js";

export async function storeGraph({ graphData, chartConfig, name, lable, insights }) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(visualization)
            .insert({
                data: graphData || {}, // Ensure graphData is an object
                chartConfig: chartConfig || [], // Ensure chartConfig is an object
                name: name || "Untitled Visualization", // Default name if not provided
                lable: lable || "Default Label", // Default label if not provided
                insights: insights || "No insights provided" // Default insights if not provided
            })
            .select("*")
            .single(); // Use single to get a single object back

        if (error) {
            console.error("Error storing graph:", error);
            return { success: false, error: error.message };
        }
        console.log("Graph stored successfully:", { success: true, data: data });
        return { success: true, data: data };

    } catch (error) {
        console.error("Error in storeGraph:", error);
        return { success: false, error: error.message };
    }
}