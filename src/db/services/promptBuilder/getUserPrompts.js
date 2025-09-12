import { getSupabaseClient } from "../../connectdb.db.js"
import { promptBuilderTable } from "../../tables.js";

export async function getUserPrompt(userId) {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(promptBuilderTable)
            .select("*")
            .eq("userId", userId)
            .order("created_at", { ascending: false });
        if (error) {
            throw error
        }
        if (!data) {
            return []
        }
        return data;
    } catch (error) {
        throw error
    }
}