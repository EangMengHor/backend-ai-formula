import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { promptBuilderTable } from "../../tables.js";

export async function renamePromptDb({
    newName,
    promptId
}) {
    try {

        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(promptBuilderTable)
            .update({ promptName: newName })
            .eq("id", promptId)
            .select()
            .single();

        if (error) {
            throw error;
        }

        return { success: true, data };

    } catch (error) {

        throw error;

    }
}