import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { user } from "../../tables.js";
import { comparePassword } from "./becrypt.js";

export async function verifyUsernameAndPassword({ email, password }) {
    try {
        const supabaseClient = await getSupabaseClient();

        const userEntry = await supabaseClient
            .from(user)
            .select("*")
            .eq("email", email)
            .single();
        if (!userEntry.data) {
            throw new Error("User not found");
        }
        const hashedPassword = userEntry.data.password;

        const isPasswordValid = await comparePassword(password, hashedPassword);
        if (!isPasswordValid) {
            throw new Error("Invalid password");
        }

        return userEntry.data; // Return the verified user data
    } catch (error) {
        console.error("error in verifying username and password");
        throw new Error(error.message);
    }
}
