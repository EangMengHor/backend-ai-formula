import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptFavoritesTable } from "../../tables.js";

export async function removeFromFavoritesDb({
    userId,
    sessionId
}) {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(mpptFavoritesTable)
            .delete()
            .eq("userId", userId)
            .eq("sessionId", sessionId)
            .select("*");
            
        if (error) {
            console.error("Error removing MPPT favorite:", error.message);
            throw new Error("Failed to remove MPPT favorite: " + error.message);
        }
        return data; // Return the deleted data for confirmation
    } catch (error) {
        console.error("[MPPT][removeFromFavorites] Error:", error.message);
        throw new Error("Failed to remove MPPT favorite: " + error.message);

    }
}