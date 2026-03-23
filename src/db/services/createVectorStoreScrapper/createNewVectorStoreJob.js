import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { vectorStoreScraperJob } from "../../tables.js";

export async function dbCreateNewVectorStoreScrapperJob({ name, prompt, reasoning = null, userId, vectorStoreId }) {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(vectorStoreScraperJob)
            .insert([
                {
                    jobName: name,
                    prompt: prompt,
                    reasoning: reasoning,
                    created_at: new Date().toISOString(),
                    lastUpdated: new Date().toISOString(),
                    numOfTimesDailyUpdated: 0,
                    userId: userId || null,     // Ensure userId is included if provided 
                    vectorStoreId: vectorStoreId || null // Ensure vectorStoreId is included if provided    
                }
            ])
            .select("*")
            .single();
        if (error) {
            throw error;
        }
        return data;
    } catch (error) {
        console.error("Error creating vector store job:", error);
        throw error;
    }
}