import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { vectorStoreScraperJob } from "../../tables.js";

export async function getVectorStoreJob(collectionId) {
    try {

        const supabasClient = await getSupabaseClient()


        const { data, error } = await supabasClient
            .from(vectorStoreScraperJob)
            .select("*")
            .eq("vectorStoreId", collectionId)

        if (error) {
            console.error("error in vector store job fetch" + error.message);
            throw new Error(error.message);
        }





        return data;



    } catch (error) {

        console.error("error in vector store job fetch" + error.message);
        throw new Error(error.message);

    }
}