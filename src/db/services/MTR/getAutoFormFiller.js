import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { autoFormFillerTable } from "../../tables.js";

export async function getAutoFormFiller({ documentName }) {
    try {
        console.log(documentName,"document name !")
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(autoFormFillerTable)
            .select("*")
            .eq("documentName", documentName)
            .single();
        if (error) {
            console.error("Error fetching auto form filler:", error);
            return null;
        }
        if (!data) {
            console.log("No data found for document:", documentName);
            return null;
        }
        return data?.formStructure;
    } catch (error) {
        console.error("Error fetching auto form filler:", error);
        throw error;
    }
}