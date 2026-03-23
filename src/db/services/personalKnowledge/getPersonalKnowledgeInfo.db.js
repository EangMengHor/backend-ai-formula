import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { personalKnowledgeCollection } from "../../tables.js";

export async function getPersonalKnowledgeInfo(collectionId) {
    try {

        const supabaseClient = await getSupabaseClient();


        const { data, error } = await supabaseClient
            .from(personalKnowledgeCollection)
            .select("*")
            .eq("id", collectionId)
            .single();


        if (error) {
            console.error("Error fetching personal knowledge info:", error);
            throw new Error("Internal Server Error");
        }

        if (!data) {
            throw new Error("Knowledge Collection Not Found");
        }

        return data;
    } catch (error) {

        console.error("Error in getPersonalKnowledgeInfo:", error);
        throw new Error("Internal Server Error");


    }
}