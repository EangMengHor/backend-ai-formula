import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_persona } from "../../tables.js";

export async function getPersonaByIdDb(personaId) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(MTR_persona)
            .select("*")
            .eq("id", personaId)
            .single();

        if (error) {
            throw new Error(`Error fetching persona by ID: ${error.message}`);
        }
        return data;
    } catch (error) {

        throw error;

    }
}