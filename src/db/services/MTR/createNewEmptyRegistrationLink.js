import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrClientRegistration } from "../../tables.js";

export async function createNewEmptyRegistrationLink() {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(mtrClientRegistration)
            .insert([
                {
                    isRegistered: false
                }
            ])
            .select()
            .single();

        if (error) {
            console.error("Supabase insert error in createNewEmptyRegistrationLink:", error);
            throw error;
        }

        return data;
    } catch (error) {
        console.error("Error in createNewEmptyRegistrationLink:", error);
        throw error;
    }
}