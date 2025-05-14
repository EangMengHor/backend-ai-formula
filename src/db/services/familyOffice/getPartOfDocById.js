import { getFamilyOfficeSupabaseClient } from "../../connectFamiltOffice.db.js";

export async function getPartOfDocById(id){
    try {
        const supabaseClient = await getFamilyOfficeSupabaseClient();
        const { data, error } = await supabaseClient
            .from("knowledgePageWisePart")
            .select("*")
            .eq("id", id)
            .single(); // Use .single() to fetch a single row
        if (error) {
            console.error("Error fetching part of document by ID:", error);
            throw new Error("Failed to fetch part of document from the database.");
        }
        return data.knowledge; // Return the fetched part of document
    } catch (error) {
        console.error("Error fetching part of document by ID:", error);
        throw new Error("Failed to fetch part of document from the database.");
    }
}