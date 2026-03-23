import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { visualization } from "../../tables.js";

export async function getGraph(dataId) {
    try {

        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(visualization)
            .select("*")
            .eq("id", dataId)
            .single(); // Use single to get a single object back


        if (error) {
            console.error("Error retrieving graph:", error);
            return { success: false, error: error.message };
        }

        if (!data) {
            console.warn("No graph found with the provided dataId:", dataId);
            return { success: false, error: "No graph found with the provided dataId." };
        }

        return data;


    } catch (error) {

        console.error("Error in getGraph:", error);
        return { success: false, error: error.message };



    }
}