import { getSupabaseClient } from "../../connectdb.db.js";
import { promptBuilderTable } from "../../tables.js";

export async function deleteUserPrompt({
    userId,
    id
}) {
    try {

        const supabaseClient = await getSupabaseClient();

        // get the prompt to verify ownership
        const { data: existingPrompt, error: fetchError } = await supabaseClient
            .from(promptBuilderTable)
            .select("*")
            .eq("id", id)
            .single();

        if (fetchError) {
            throw fetchError;
        }
        if (!existingPrompt) {
            throw new Error("Prompt not found");
        }

        if (existingPrompt.userId !== userId) {
            throw new Error("Unauthorized: You do not own this prompt");
        }

        const { data, error } = await supabaseClient
            .from(promptBuilderTable)
            .delete()
            .eq("id", id)
            .eq("userId", userId)
            .select("*");

        if (error) {
            throw error;
        }

        return data;

    } catch (error) {

        throw error

    }
}