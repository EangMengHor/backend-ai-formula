import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptFavoritesTable, mpptJobTable } from "../../tables.js";

export async function createNewMpptFavoriteDb({
    userId,
    sessionId
}) {
    try {
        const supbaseClient = await getSupabaseClient();

        const { data, error } = await supbaseClient
            .from(mpptFavoritesTable)
            .insert([
                {
                    userId: userId,
                    sessionId: sessionId
                }
            ])
            .select("*");

        if (error) {
            console.error("Error inserting new MPPT favorite:", error.message);
            throw new Error("Failed to create new MPPT favorite: " + error.message);
        }

        return data; // Return the inserted data for confirmation
    } catch (error) {
        console.error("[MPPT][createNewMpptFavorite] Error:", error.message);
        throw new Error("Failed to create new MPPT favorite: " + error.message);
    }
}