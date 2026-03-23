import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function storeLongTextLogs({
    sessionId = "",
    analysisReport = "",
    name = "",
    amendmentLink = ""
}) {
    try {
        const supabaseClient = await getSupabaseClient()
        const { data, error } = await supabaseClient
            .from("MTR_300")
            .insert([
                {
                    analysisReport,
                    sessionId,
                    name,
                    amendmentLink
                }
            ])
            .select("*")
        if (error) {
            console.error("Supabase insert error:", error);
            throw error;
        }

        return data;

    } catch (error) {

        console.error("Error storing long text logs:", error);
        throw error;

    }
}