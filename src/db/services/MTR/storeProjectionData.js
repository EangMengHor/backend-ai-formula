import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrProjectionHistory } from "../../tables.js";

export async function storeProjectionDataDb({
    input,
    output,
    userId
}) {
    try {

        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(mtrProjectionHistory)
            .insert([
                {
                    userId: userId,
                    input,
                    output
                }
            ])
        if (error) {
            console.error("Supabase insert error in storeProjectionData:", error);
            throw error;
        }
        return true;
    } catch (error) {

        console.error("Error in storeProjectionData service:", error);
        throw error;


    }
}