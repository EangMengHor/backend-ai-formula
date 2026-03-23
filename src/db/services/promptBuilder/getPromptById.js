import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { promptBuilderTable } from "../../tables.js";

export async function getPromptByIdDb(id) {
    try {

        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(promptBuilderTable)
            .select("output,promptName,created_at")
            .eq("id", id)
            .order("created_at", { ascending: false })
            .single();

        if (error) {
            console.error("Supabase Select Error in getPromptById:", error);
            throw new Error("Database Selection Error");
        }

        return data;

    } catch (error) {

        throw error;

    }
}