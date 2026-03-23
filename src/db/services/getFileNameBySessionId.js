import { getSupabaseClient } from "../connections/connectdb.db.js";
import { uploadedFiles } from "../tables.js";

export async function getFileNameBySessionId(sessionId) {
    try {

        const supabaseClient = await getSupabaseClient()

        const { data, error } = await supabaseClient
            .from(uploadedFiles)
            .select("fileName")
            .eq("sessionId", sessionId)
        if (error) {
            console.error("Error fetching file name by session ID:", error);
            throw error;
        }
        return data.map(file => file.fileName);
    } catch (error) {

        console.error("Error in getFileNameBySessionId:", error);
        throw error;

    }
}