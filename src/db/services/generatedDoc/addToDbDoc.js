import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { generatedDocTable } from "../../tables.js";

export async function addToDbDoc(sections, status = "Sections Generated") {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(generatedDocTable)
            .insert([
                {
                    isError: false,
                    content: sections,
                    status: status,
                }
            ])
            .select("*")
            .single();
        if (error) {
            console.error("Error inserting new document:", error);
            throw new Error("Failed to create new document");
        }
        console.log("New document created successfully:", data);
        return data.id;
    } catch (error) {
        console.error("Error creating new document in the database:", error);
        throw new Error("Failed to create new document");
    }
}