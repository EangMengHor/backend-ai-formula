import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_api_users } from "../../tables.js";

export async function createNewApiUserDB(email, hashedPassword, otp) {
    try {
        const supabaseClient = await getSupabaseClient();
        console.log("Creating new MTR API user account for email:", email);

        // First, check if the email already exists
        const { data: existingUser, error: selectError } = await supabaseClient
            .from(MTR_api_users)
            .select("id, created_at")
            .eq("email", email)
            .single();

        if (selectError && selectError.code !== 'PGRST116') { // PGRST116 is "not found" for single()
            console.error("Supabase select error in createNewApiUserDB:", selectError);
            throw selectError;
        }

        if (existingUser) {
            if (existingUser.created_at && ((new Date()) - new Date(existingUser.created_at)) < 30 * 1000) {
                const elapsed = (new Date()) - new Date(existingUser.created_at);
                const waitSeconds = Math.ceil((30 * 1000 - elapsed) / 1000);
                throw new Error(`Wait for ${waitSeconds} seconds before sending another email`);
            }
            const { error: deleteError } = await supabaseClient
                .from(MTR_api_users)
                .delete()
                .eq("email", email);

            if (deleteError) {
                console.error("Supabase delete error in createNewApiUserDB:", deleteError);
                throw deleteError;
            }
        }

        // Now insert the new API user account
        const { data, error } = await supabaseClient
            .from(MTR_api_users)
            .insert([
                {
                    email: email,
                    password: hashedPassword,
                    otp,
                    credits: 0,
                    isVerified: false
                }
            ])
            .select()
            .single();

        if (error) {
            console.error("Supabase insert error in createNewApiUserDB:", error);
            throw error;
        }

        return data;

    } catch (error) {
        console.error("Error in createNewApiUserDB:", error);
        throw error;
    }
}
