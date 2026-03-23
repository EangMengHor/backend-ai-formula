import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { autoFormFillerTable } from "../../tables.js";

export async function storeAutoFormFiller({
    documentName,
    formFieldData = []
}) {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(autoFormFillerTable)
            .insert([
                {
                    documentName: documentName?.toLowerCase(),
                    formStructure: formFieldData
                }
            ])
            .select("*")
            .single();
        if (error) {
            console.error("Error inserting into autoFormFillerTable:", error);
            throw error;
        }
        console.log("Inserted data into autoFormFillerTable:", data);
        return data;
    } catch (error) {
        console.error("Error in storeAutoFormFiller:", error);
        throw error;
    }
}