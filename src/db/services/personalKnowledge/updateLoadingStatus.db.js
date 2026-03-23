import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function updateLoadingStatus(jobId, isLoading) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from("vectorStoreScraperJob")
            .update({ loading: isLoading })
            .eq("id", jobId)
            .select();

        if (error) {
            console.error("Error updating loading status:", error);
            return { success: false, error: error.message };
        }

        return { success: true, data: data[0] };
    } catch (error) {
        console.error("Error in updateLoadingStatus:", error);
        return { success: false, error: error.message };
    }
}