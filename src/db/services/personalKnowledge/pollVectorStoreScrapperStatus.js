import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { vectorStoreScraperJob } from "../../tables.js";

export async function pollVectorStoreScrapperStatus(jobId) {
    try {

        const supabaseClient = await getSupabaseClient()


        const { data, error } = await supabaseClient
            .from(vectorStoreScraperJob)
            .select("*")
            .eq("id", jobId);

        if (error) {
            console.error("Error fetching vector store scrapper job status:", error);
            throw new Error("Internal Server Error");
        }

        if (data.length === 0) {
            throw new Error("Job not found");
        }

        const job = data[0];
        return job


    } catch (error) {

        console.error("Error in pollVectorStoreScrapperStatus:", error);
        throw new Error("Internal Server Error");

    }
}