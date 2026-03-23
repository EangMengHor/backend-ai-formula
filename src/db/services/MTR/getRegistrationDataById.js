import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrClientRegistration } from "../../tables.js";

export async function getRegistrationDataById(id) {
    try {

        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(mtrClientRegistration)
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            console.error("Supabase select error in getRegistrationDataById:", error);
            throw new Error("Database error");
        }

        return data;
    } catch (error) {

        console.error("Error in getRegistrationDataById:", error);
        throw new Error("Failed to get registration data by ID");

    }
}