import { getSupabaseClient } from "../../connectdb.db.js";
import { user } from "../../tables.js";

export async function getIsUserPersonalProfileComplete(userId) {
    const supabase = await getSupabaseClient();
    const { data, error } = await supabase
        .from(user)
        .select('*')
        .eq('id', userId)
        .single();

    if (error) {
        console.error('Error fetching personal profile:', error);
        return false;
    }

    return data.isPersonalProfileCompleted && data.isPersonalKnowledgeOn;
}