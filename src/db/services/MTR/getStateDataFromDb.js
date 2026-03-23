import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { projectionStateDataTable } from "../../tables.js";

export async function getStateDataFromDb(state) {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(projectionStateDataTable)
            .select('*')
            .eq('state', state)

        if (error) {
            throw new Error(error.message);
        }

        return Array.isArray(data) && data.length > 0 ? data[data.length - 1] : 
        (data || null);
    } catch (error) {
        throw new Error(error.message);
    }
}