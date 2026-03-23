import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrProjectionHistory } from "../../tables.js";

export async function getProjectionByIdDb(projectionId) {
    try {

        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(mtrProjectionHistory)
            .select("*")
            .eq("id", projectionId)
            .single();

        if (error) {
            console.error("Supabase select error in getProjectionById:", error);
            throw error;
        }

        return data;


    } catch (error) {

        console.error("Error in getProjectionById service:", error);
        throw error;

    }
}