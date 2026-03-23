import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrUser } from "../../tables.js";

export async function getUserByEmail(email) {
    try {

        const supabaseClient = await getSupabaseClient();
        const { data, error } = await supabaseClient
            .from(mtrUser)
            .select("*")
            .eq("email", email)
            .eq("isOTPVerified", true);

        if (error) {
            console.error("Supabase select error in getUserByEmail:", error);
            return true;
        }
        
        if (!data || data.length === 0) {
            return false;
        }
        return true;
    } catch (error) {
        console.error("Error in getUserByEmail:", error);
        throw false;
    }
}