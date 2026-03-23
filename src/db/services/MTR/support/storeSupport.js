import { getSupabaseClient } from "../../../connections/connectdb.db.js";
import { supportTicketTable } from "../../../tables.js";

export async function supportTicketDb({
    tags,
    userId,
    desc
}) {
    try {
        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(supportTicketTable)
            .insert({
                userId,
                tags: Array.isArray(tags) ? tags : [tags],
                description: desc
            })
            .select()
            .single();
        if (error) {
            console.error("Supabase insert error in supportTicket:", error);
            throw new Error(`Error storing support ticket: ${error.message}`);
        }

        return data;
    } catch (error) {
        console.error("Error in supportTicket service:", error);
        throw error;

    }
}