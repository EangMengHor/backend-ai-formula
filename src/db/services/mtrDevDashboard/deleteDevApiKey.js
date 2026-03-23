import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_api_key } from "../../tables.js";

/**
 * Deletes an API key for MTR Developer user
 * Verifies the key belongs to the user before deletion
 * @param {number} keyId - The ID of the API key to delete
 * @param {number} userId - The developer user ID (for authorization)
 * @returns {Promise<Object>} Result of the deletion operation
 */
export async function deleteDevApiKey(keyId, userId) {
    try {
        const supabaseClient = await getSupabaseClient();

        if (!keyId || !userId) {
            throw new Error("API key ID and User ID are required");
        }

        // Verify the key belongs to this user before deleting
        const { data: keyData, error: selectError } = await supabaseClient
            .from(MTR_api_key)
            .select("id, userId")
            .eq("id", keyId)
            .single();

        if (selectError) {
            console.error("Error fetching API key for deletion:", selectError);
            throw new Error("API key not found");
        }
        console.log("Fetched API key data for deletion:", keyData);
        if (!keyData || keyData.userId !== userId) {
            throw new Error("Unauthorized: This API key does not belong to you");
        }

        // Delete the key
        const { data, error } = await supabaseClient
            .from(MTR_api_key)
            .delete()
            .eq("id", keyId)
            .eq("userId", userId);

        if (error) {
            console.error("Error deleting API key:", error);
            throw error;
        }

        return data;

    } catch (error) {
        console.error("Error in deleteDevApiKey:", error);
        throw error;
    }
}
