import { getFamilyOfficeSupabaseClient } from "../../connectFamiltOffice.db.js";

export async function   getPageWiseData(sessionId){
    try {
        const supabaseClient = await getFamilyOfficeSupabaseClient();
        const { data, error } = await supabaseClient
            .from("fileChunkParts")
            .select("*")
            .eq("sessionId", sessionId)

        if (error) {
            console.error("Error fetching page-wise data:", error);
            throw new Error("Failed to fetch page-wise data from the database.");
        }
        return data; // Return the fetched page-wise data
    } catch (error) {
        console.error("Error fetching page-wise data:", error);
        throw new Error("Failed to fetch page-wise data from the database.");
    }
}