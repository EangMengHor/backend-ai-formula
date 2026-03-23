import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { user } from "../../tables.js";

export async function getUserById(userId) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(user)
            .select('*')
            .eq('id', userId)
            .single();

        if (error) {
            console.error("Supabase select error in getUserById:", error);
            throw new Error("Database error");
        }

        return data;
    } catch (error) {

        console.error("Error in getUserById:", error);
        throw new Error("Failed to get user by ID");

    }
}