import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptFavoritesTable } from "../../tables.js";

export async function getUsersMpptFavoritesDb(userId) {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(mpptFavoritesTable)
            .select("*")
            .eq("userId", userId);

        if (error) {
            if (error.code === "PGRST116") {
                return [];
            }
            throw new Error("Failed to get user's MPPT favorites: " + error.message);
        }

        return data;
    } catch (error) {
        console.log("[MPPT][getUsersMpptFavoritesDb] Error:", error.message);
        throw new Error("Failed to get user's MPPT favorites: " + error.message);
    }
}