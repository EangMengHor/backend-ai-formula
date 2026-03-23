import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function getFilesBySessionId(sessionId) {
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
      .from("manus_file")
      .select("*")
      .eq("sessionId", sessionId);
        
    if (error) {
      console.error("Error fetching files by session ID:", error);
      throw new Error("Failed to fetch files from the database.");
    }
    return data;
  } catch (error) {
    console.error("Error fetching files by session ID:", error);
    throw error;
  }
}
