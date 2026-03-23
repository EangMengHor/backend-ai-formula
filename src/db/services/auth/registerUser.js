import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { user } from "../../tables.js";

export async function registerUser({ email, password }) {
  try {
    const supabaseClient = await getSupabaseClient();
    // The 'password' parameter is assumed to be already hashed by the caller.
    const hashedPassword = password;
    // Check if the user already exists
    const { data: existingUser, error: existingUserError } =
      await supabaseClient.from(user).select("*").eq("email", email).single();

    if (existingUserError && existingUserError.code !== "PGRST116") {
      throw new Error(
        `Error checking existing user: ${existingUserError.message}`
      );
    }

    if (existingUser) {
      throw new Error("email already exists");
    }
    // Insert the new user into the database
    const { data: newUser, error: insertError } = await supabaseClient
      .from(user)
      .insert([{ email: email, password: hashedPassword }])
      .select("*") // Select the inserted user data
      .single();

    if (insertError) {
      throw new Error(`Error inserting new user: ${insertError.message}`);
    }

    return newUser; // Return the newly created user data
  } catch (error) {
    console.error("Error in registering user:", error);
    throw new Error(`Failed to register user: ${error.message}`);
  }
}
