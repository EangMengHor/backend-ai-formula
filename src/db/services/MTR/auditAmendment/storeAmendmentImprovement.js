import { getSupabaseClient } from "../../../connections/connectdb.db.js"

export async function storeAmendmentImprovement({
    imageUrls = [],
    improvement = "",
    isImprovement = false
}) {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from("MTR_TEST")
            .insert([
                {
                    imageUrls,
                    improvement,
                    isImprovement
                }
            ])
            .select("*")
        if (error) {
            throw error
        }
        return data;
    } catch (error) {
        throw error
    }
}