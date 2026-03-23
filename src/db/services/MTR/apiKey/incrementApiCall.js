import { getSupabaseClient } from "../../../connections/connectdb.db.js";
import { MTR_api_key } from "../../../tables.js";

export async function incrementApiCall(key) {
    try {
        const index = key.split("_")[key.split("_").length - 1];
        const supabaseClient = await getSupabaseClient();
        const { data: oldData, error: oldError } = await supabaseClient
            .from(MTR_api_key)
            .select("called")
            .eq('id', index)
            .single();

        if (oldError) {
            console.error("Error fetching API key for incrementing call count:", oldError);
            throw oldError;
        }

        const newApiCalls = (oldData.api_calls || 0) + 1;

        const { data, error } = await supabaseClient
            .from(MTR_api_key)
            .update({ called: newApiCalls })
            .eq('id', index)
            .select()
            .single();

    } catch (error) {
        console.error("Error in incrementApiCall:", error);
        throw error;
    }
}