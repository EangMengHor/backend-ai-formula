import { getSupabaseClient } from "../../../connectdb.db.js";
import { MTR_api_key } from "../../../tables.js";

export async function getApiKey(index) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(MTR_api_key)
            .select("*")
            .eq("id", index)
            .single();

        if (error) {
            console.error("Error fetching API key:", error);
            throw error;
        }

        if (!data) {
            return false;
        }

        return data.api_key;
    } catch (error) {
        console.error("Error in getApiKey:", error);
        throw error;
    }

}