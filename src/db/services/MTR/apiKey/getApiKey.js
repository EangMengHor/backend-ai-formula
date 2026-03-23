import { getSupabaseClient } from "../../../connections/connectdb.db.js";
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
            if (error.code === "PGRST116") {
                return false; // API key not found
            }
            console.error("Error fetching API key:", error);
            throw error;
        }

        if (!data) {
            return false;
        }

        return data;
    } catch (error) {
        console.error("Error in getApiKey:", error);
        throw error;
    }

}