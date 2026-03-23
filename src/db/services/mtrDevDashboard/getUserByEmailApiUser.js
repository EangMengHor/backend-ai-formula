import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_api_users } from "../../tables.js";

export async function getUserByEmailApiUser(email) {
    try {
        const supabaseClient = await getSupabaseClient();
        console.log("Fetching MTR API user by email:", email);

        const { data, error } = await supabaseClient
            .from(MTR_api_users)
            .select("*")
            .eq("email", email)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                // User not found
                return null;
            }
            console.error("Supabase select error in getUserByEmailApiUser:", error);
            throw error;
        }

        return data;

    } catch (error) {
        console.error("Error in getUserByEmailApiUser:", error);
        throw error;
    }
}
