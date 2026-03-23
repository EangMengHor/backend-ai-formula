import { getSupabaseClient } from "../../connections/connectdb.db.js"
import { mpptFilesTable } from "../../tables.js";

export async function getSessionFiles(sessionId) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(mpptFilesTable)
            .select("*")
            .eq("sessionId", sessionId);
        if (error) {
            if (error.code === "PGRST116") {
                // No rows found, return empty array
                return [];
            }
            console.log("Supabase error:", error);
            throw new Error("Failed to get session files");
        }

        return data;
    } catch (error) {
        console.error(error.message)
        throw new Error("failed to get session files")
    }
}