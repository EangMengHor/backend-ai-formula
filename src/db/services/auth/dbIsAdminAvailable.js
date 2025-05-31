import { getSupabaseClient } from "../../connectdb.db.js";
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
            console.log("No admin found for userId:", userId);
            return false; // No admin entry found
        }

        console.log("Admin found for userId:", userId);
        if (data.isAdmin == 2) {
            console.log("User is an admin");
            return true; // User is an admin`
        }
        console.log("User is not an admin");
        return false; // User is not an admin



    } catch (error) {
        throw new Error(`Error checking admin availability: ${error.message}`);

    }
}