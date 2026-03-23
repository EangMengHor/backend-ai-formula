import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { vectorStoreScraperCitations } from "../../tables.js";

export async function getVectorStoreCitation(jobId) {
    try {
        const supabaseClient = await getSupabaseClient()
        const { data, error } = await supabaseClient
            .from(vectorStoreScraperCitations)
            .select("*")
            .eq("jobId", typeof jobId === "string" ? Number(jobId) : jobId);

        if (error) {
            console.error("Error fetching vector store data:", error);
            throw new Error("Internal Server Error");
        }

        return data;
    } catch (error) {
        console.error("Error in getVectorStoreData:", error);
        throw new Error("Internal Server Error");
    }
}