import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_api_users } from "../../tables.js";
import { comparePassword } from "../auth/becrypt.js";

export async function checkApiUserPassword({ email, password }) {
    try {
        const supabaseClient = await getSupabaseClient();
        console.log("Authenticating MTR API user with email:", email);

        if (!email || !password) {
            throw new Error("Email and password are required for login");
        }

        const { data, error } = await supabaseClient
            .from(MTR_api_users)
            .select("*")
            .eq("email", email)
            .single();
        
        if (error) {
            console.error("Supabase select error in checkApiUserPassword:", error);
            throw new Error(`Error during login: ${error.message}`);
        }

        if (!data) {
            throw new Error("User not found with the provided email");
        }

        if (!data.isVerified) {
            throw new Error("Account not verified. Please verify your email before logging in.");
        }

        // if (!await comparePassword(password, data.password)) {
        //     throw new Error("Incorrect password");
        // }

        return data;

    } catch (error) {
        console.error("Error in checkApiUserPassword:", error);
        throw new Error(error?.message || "Unknown error during login");
    }
}
