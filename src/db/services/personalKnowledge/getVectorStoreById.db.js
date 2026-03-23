import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { vectorStoreScraperJob } from "../../tables.js";

export async function getVectorStoreById(jobId) {
    try {

        const supabaseClient = await getSupabaseClient()

        // Await the query
        const { data, error } = await supabaseClient
            .from(vectorStoreScraperJob)
            .select("*")
            .eq("id", typeof jobId === "string" ? Number(jobId) : jobId)
            .single();

        if (error) {
            console.error("Error fetching vector store job:", error);
            throw new Error("Internal Server Error");
        }
        console.log(data, jobId)


        return data;

    } catch (error) {

        console.error("Error in getVectorStoreById:", error);
        throw new Error("Internal Server Error");

    }
}