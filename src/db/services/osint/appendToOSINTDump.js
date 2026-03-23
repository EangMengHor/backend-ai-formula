import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { osintAPIDump } from "../../tables.js";

export async function appendToOSINTDump(apiType, data) {
    try {

        const supabaseClient = await getSupabaseClient();

        const { data: osintDump, error: fetchError } = await supabaseClient
            .from(osintAPIDump)
            .insert([
                {
                    result: data,
                    apiType: apiType,
                }
            ])
            .select("*")
            .single();
        if (fetchError) {
            console.error("Error fetching OSINT dump:", fetchError.message);
            throw new Error(`Error fetching OSINT dump: ${fetchError.message}`);
        }
        if (!osintDump) {
            console.error("OSINT dump not found or could not be created.");
            throw new Error("OSINT dump not found or could not be created.");
        }
        return osintDump;
    } catch (error) {

        console.error("Error appending to OSINT dump:", error.message);
        throw new Error(`Error appending to OSINT dump: ${error.message}`);

    }
}