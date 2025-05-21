import { getSupabaseClient } from "../../connectdb.db.js";
import { user } from "../../tables.js";

export async function toggleUserPersonalKnowledgeStatusDb(userId, toggleValue) {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(user)
            .update({ isPersonalKnowledgeOn: toggleValue })
            .eq("id", userId)
            .select("*") // Select the updated row
            .single();
        if (error) {
            console.error("Error updating user personal knowledge status:", error);
            throw new Error("Failed to update user personal knowledge status.");
        }
        delete data?.password
        return data; // Return the updated data
    } catch (error) {
        console.error("Error in toggleUserPersonalKnowledgeStatusDb:", error);
        throw new Error("Failed to update user personal knowledge status.");
    }
}