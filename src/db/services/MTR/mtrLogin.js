import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrUser } from "../../tables.js";
import { comparePassword } from "../auth/becrypt.js";

export async function checkDbPassword({
    email,
    password
}) {
    try {
        const supabaseClient = await getSupabaseClient();

        if (!email || !password) {
            throw new Error("Email and password are required for login");
        }

        const { data, error } = await supabaseClient
            .from(mtrUser)
            .select("*")
            .eq("email", email)
            .single();

        if (error) {
            console.error("Supabase select error in mtrLogin:", error);
            throw new Error(`Error during login: ${error.message}`);
        }

        if (!data) {
            throw new Error("User not found with the provided email");
        }

        if (!data.isOTPVerified) {
            throw new Error("Account not verified. Please verify your email before logging in.");
        }

        if (!await comparePassword(password, data.password)) {
            throw new Error("Incorrect password");
        }

        return data;
    } catch (error) {

        console.error("Error in mtrLogin:", error);
        throw new Error(error?.message || "Unknown error during login");

    }
}