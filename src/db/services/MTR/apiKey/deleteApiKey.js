import { getSupabaseClient } from "../../../connections/connectdb.db.js";
import { MTR_api_key } from "../../../tables.js";

export async function deleteApiKey(keyId) {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(MTR_api_key)
            .delete()
            .eq('id', keyId);
        if (error) {
            console.error("Error deleting API key:", error);
            throw error;
        }
        return data;
    } catch (error) {
        console.error("Error deleting API key:", error);
        throw error;
    }
}