import { getSupabaseClient } from "../connectdb.db.js";
import { chatSession } from "../tables.js";

export async function getUserIdFromSessionId(sessionId) {
    const supabase = await getSupabaseClient();
    const { data, error } = await supabase
        .from(chatSession)
        .select('userid')
        .eq('sessionid', sessionId)
        .single();

    if (error) {
        console.error('Error fetching user ID from session ID:', error);
        return null;
    }

    return data.userid;
}