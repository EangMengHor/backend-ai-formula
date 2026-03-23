import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function storeNewFileObj(sessionId, fileId, fileName) {
  if (!sessionId || !fileId || !fileName) {
    throw new Error("sessionId, fileId and fileName are required.");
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
      .insert({
        sessionId: sessionId,
        fileId: fileId,
        fileName: fileName,
      })
      .select("id")
      .single();

    if (error) {
      throw error;
    }
    return data;
  } catch (error) {
    console.error("Error storing new file object:", error);
    throw error;
  }
}
