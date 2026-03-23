import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function updateTaskId(sessionId, manusTaskId) {
    if (!sessionId || !manusTaskId) {
        throw new Error("sessionId and manusTaskId are required.");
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
            .update({
                manus_task_id: manusTaskId,
            })
            .eq("sessionId", sessionId)
            .select("id")
            .single();

        if (error) {
            console.error("Error updating task ID:", error);
            throw error;
        }
        return data;
    } catch (error) {
        console.error("Error updating task ID:", error);
        throw error;
    }
}
