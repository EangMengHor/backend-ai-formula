import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { user } from "../../tables.js";

export async function dbIsAdminAvailable(userId) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(user)
            .select("*")
            .eq("id", userId)
            .single();

        if (error) {
            console.error("Error checking admin availability:", error);
            throw new Error(`Failed to check admin availability: ${error.message}`);
        }
        if (!data) {
            return false; // No admin entry found
        }

        if (data.isAdmin == 2) {
            return true; // User is an admin`
        }
        return false; // User is not an admin
    } catch (error) {
        throw new Error(`Error checking admin availability: ${error.message}`);
    }
}
