import { getSupabaseClient } from "../../connections/connectdb.db.js"
import { promptBuilderTable } from "../../tables.js";

export async function deletePromptDb({
    userId,
    promptId
}) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(promptBuilderTable)
            .select("*")
            .eq("id", promptId)
            .single();

        if (error) {
            throw error;
        }

        if (!data || !data?.userId || data?.userId !== userId) {
            throw new Error("Prompt not found or unauthorized");
        }

        const { error: deleteError } = await supabaseClient
            .from(promptBuilderTable)
            .delete()
            .eq("id", promptId)
            .eq("userId", userId);

        if (deleteError) {
            throw deleteError;
        }

        return { success: true };

    } catch (error) {

        throw error

    }
}