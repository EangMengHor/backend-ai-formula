import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { generatedDocTable } from "../../tables.js";

export async function updateDbDoc(docId, updates) {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(generatedDocTable)
            .update(updates)
            .eq('id', docId)
            .select("*")
            .single();

        if (error) {
            console.error("Error updating document:", error);
            throw new Error("Failed to update document");
        }
        console.log("Document updated successfully:", data);
        return data;
    } catch (error) {
        console.error("Error updating document in the database:", error);
        throw new Error("Failed to update document");
    }
}