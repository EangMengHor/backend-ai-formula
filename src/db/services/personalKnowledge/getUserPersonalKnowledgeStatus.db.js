import { getSupabaseClient } from "../../connectdb.db.js";
import { user } from "../../tables.js";

export async function getUserPersonaKnowledgeStatusDb(userId) {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(user)
            .select("*")
            .eq("id", userId);

        if (error) {
            console.error("Error fetching user personal knowledge status:", error);
            throw new Error("Failed to retrieve user personal knowledge status.");
        }

        if (data && data.length > 0) {
            return data[0].isPersonalKnowledgeOn; // Return the first user record
        } else {
            console.warn("No user found with the provided ID.");
            return null; // No user found
        }
    } catch (error) {

        console.error("Error in getUserPersonaKnowledgeStatusDb:", error);
        throw new Error("Failed to retrieve user personal knowledge status.");

    }
}