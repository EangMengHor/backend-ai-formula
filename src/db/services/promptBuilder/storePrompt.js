import { getSupabaseClient } from "../../connectdb.db.js"
import { promptBuilderTable } from "../../tables.js";

export async function storePrompt({
    prompt,
    jsonData,
    userId
}) {
    try {


        const supabaseClient = await getSupabaseClient();


        const { data, error } = await supabaseClient
            .from(promptBuilderTable)
            .insert([
                {
                    prompt,
                    json: jsonData,
                    userId: userId
                }
            ])
            .select("*")

        if (error) {
            throw error
        }
        return data[0];
    } catch (error) {

        throw error

    }
}