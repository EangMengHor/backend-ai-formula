import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function getTaskBySessionId(sessionId) {
    if (!sessionId) {
        throw new Error("sessionId is required.");
    }
    try {
        const supabaseClient = await getSupabaseClient();
        if (!supabaseClient) {
            console.error(
                "Supabase client initialization failed. Please check your connection settings."
            );
            throw new Error("Supabase client is not initialized.");
        }

        const { data, error } = await supabaseClient
            .from("manus_session_task")
            .select("*")
            .eq("sessionId", sessionId)
            .single();

        if (error) {
            console.error("Error fetching task by session ID:", error);
            if (error.code === 'PGRST116') {
                return null; // No matching record found
            }
            throw new Error("Failed to fetch task from the database.");
        }
        return data;
    } catch (error) {
        console.error("Error fetching task by session ID:", error);
        throw error;
    }
}
