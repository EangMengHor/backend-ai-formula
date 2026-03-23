import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrUser } from "../../tables.js";

export async function createNewAccountDB(email, hashedPassword, OTP) {
    try {
        const supabaseClient = await getSupabaseClient();
        console.log("Creating new MTR account for email:", email, hashedPassword, OTP);

        // First, check if the email already exists
        const { data: existingUser, error: selectError } = await supabaseClient
            .from(mtrUser)
            .select("id, created_at")
            .eq("email", email)
            .single();

        if (selectError && selectError.code !== 'PGRST116') { // PGRST116 is "not found" for single()
            console.error("Supabase select error in createNewAccountDB:", selectError);
            throw selectError;
        }



        if (existingUser) {
            if (existingUser.created_at && ((new Date()) - new Date(existingUser.created_at)) < 30 * 1000) {
                const elapsed = (new Date()) - new Date(existingUser.created_at);
                const waitSeconds = Math.ceil((30 * 1000 - elapsed) / 1000);
                throw new Error(`Wait for ${waitSeconds} seconds before sending another email`);
            }
            const { error: deleteError } = await supabaseClient
                .from(mtrUser)
                .delete()
                .eq("email", email);

            if (deleteError) {
                console.error("Supabase delete error in createNewAccountDB:", deleteError);
                throw deleteError;
            }
        }

        // Now insert the new account
        const { data, error } = await supabaseClient
            .from(mtrUser)
            .insert([
                {
                    email: email,
                    password: hashedPassword,
                    OTP,
                    credits: 0,
                    additionalCredits: 0,
                    isOTPVerified: false
                }
            ])
            .select()
            .single();

        if (error) {
            console.error("Supabase insert error in createNewAccountDB:", error);
            throw error;
        }

        return data;

    } catch (error) {
        console.error("Error in createNewAccountDB:", error);
        throw error;
    }
}