import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_persona } from "../../tables.js";

export async function getAllPersonaDb() {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(MTR_persona)
            .select("personaName,personaDescription,id");

        if (error) {
            throw new Error(`Error fetching personas: ${error.message}`);
        }
        return data;
    } catch (error) {
        console.error("Error in getAllPersona:", error);
        throw error;
    }
}