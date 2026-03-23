import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrServices } from "../../tables.js";

export async function getMTRServices() {
    try {

        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(mtrServices)
            .select("*");

        if (error) {
            console.error("Supabase select error in getMTRServices:", error);
            throw error;
        }
        return data;


    } catch (error) {
        console.error("Error in getMTRServices:", error);
        throw error;

    }
}