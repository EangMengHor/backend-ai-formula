import { getSupabaseClient } from "../../../connections/connectdb.db.js";
import { MTR_api_key } from "../../../tables.js";
import { hashPassword } from "../../auth/becrypt.js";

export async function storeNewKey(key) {

    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(MTR_api_key)
            .insert([
                {
                    api_key: "temp",
                    called: 0
                }
            ])
            .select("*")
            .single();

        const index = data.id;

        const newKey = key + "_" + index

        await supabaseClient
            .from(MTR_api_key)
            .update({ api_key: await hashPassword(newKey) })
            .eq("id", index);

        if (error) {
            console.error("Error storing new API key:", error);
            throw error;
        }

        return newKey;
    } catch (error) {
        console.error("Exception in storeNewKey:", error);
        throw error;
    }

}