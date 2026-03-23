import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { promptBuilderTable } from "../../tables.js";

export async function getPromptDb({
    userId
}) {
    try {
        const supabase = await getSupabaseClient();
        const { data, error } = await supabase
            .from(promptBuilderTable)
            .select("mode,output,promptName,created_at,id")
            .order("created_at", { ascending: true })
            .eq("userId", userId);
        if (error) {
            console.error("Supabase Select Error in getPrompt:", error);
            throw new Error("Database Selection Error");
        }
        return data;
    } catch (error) {
        console.error("Error in getPrompt:", error);
        throw new Error("Internal Server Error");
    }
}