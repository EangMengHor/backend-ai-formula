import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrUser } from "../../tables.js";

export async function getUserById(userId) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(mtrUser)
            .select("*")
            .eq("id", userId)
            .single();
        // no user error
        if (error && error.code === 'PGRST116') {
            return null;
        }
        if (error) {
            console.error("Supabase select error in getUserById:", error);
            throw error;
        }
        if (!data) {
            throw new Error("User not found with the provided ID");
        }
        return data;
    } catch (error) {
        console.error("Error in getUserById service:", error);
        throw error;
    }
}