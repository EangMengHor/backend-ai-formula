import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { generatedDocTable } from "../../tables.js";

export async function getDbDoc(docId) {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(generatedDocTable)
            .select("*")
            .eq("id", docId)
            .single();
        if (error) {
            console.error("Error fetching document:", error);
            throw new Error("Failed to fetch document");
        }
        if (!data) {
            throw new Error("Document not found");
        }
        console.log("Document fetched successfully:", data);
        return data;
    } catch (error) {
        console.error("Error fetching document from the database:", error);
        throw new Error("Failed to fetch document");
    }
}