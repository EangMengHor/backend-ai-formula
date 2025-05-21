import { getSupabaseClient } from "../../connectdb.db.js";
import { personalProfile, user } from "../../tables.js";

export async function getUserPersonalProfileDb(userId) {
    try {
        const supabase = await getSupabaseClient();
        const { data, error } = await supabase
            .from(personalProfile)
            .select('*')
            .eq('userid', userId)
            .single();

        if (error) {
            console.error('Error fetching user personal profile:', error);
            return null;
        }

        return data;
    } catch (error) {
        console.error('Error fetching user personal profile:', error);
        throw new Error('Failed to fetch user personal profile');

    }
}