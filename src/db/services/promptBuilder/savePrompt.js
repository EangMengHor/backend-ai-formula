import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { promptBuilderTable } from "../../tables.js";

export async function savePromptDb({
    prompt,
    promptName,
    userId,
    format = "normal",
    templates = [],
}) {
    try {

        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(promptBuilderTable)
            .insert([
                {
                    output: prompt,
                    promptName: promptName,
                    userId: userId,
                    mode: format,
                    files: templates
                }
            ])
            .select()
            .single();

        if (error) {
            console.error("Supabase Insert Error in savePrompt:", error);
            throw new Error("Database Insertion Error");
        }

        return data;


    } catch (error) {

        console.error("Error in savePrompt:", error);
        throw new Error("Internal Server Error");

    }
}