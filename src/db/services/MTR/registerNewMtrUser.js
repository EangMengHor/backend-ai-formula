import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrClientRegistration } from "../../tables.js";
import { registerUser } from "../auth/registerUser.js";

export async function registerNewMtrUser({
    email,
    password,
    registrationId,
}) {
    try {
        const supabaseClient = await getSupabaseClient();

        // confirm if link is there
        const { data: existingLink, error: existingLinkError } = await supabaseClient
            .from(mtrClientRegistration)
            .select("*")
            .eq("id", registrationId)
            .single();

        if (existingLinkError || !existingLink) {
            console.error("Error fetching existing link:", existingLinkError);
            throw new Error("Failed to fetch existing link");
        }

        const user = await registerUser({
            email,
            password
        })

        if (!user || !user.id) {
            throw new Error("User registration failed");
        }

        const { data, error } = await supabaseClient
            .from(mtrClientRegistration)
            .update({
                userId: user.id,
                isRegistered: true
            })
            .eq('id', registrationId)
            .select('*')
            .single();

        if (error) {
            console.error("Supabase update error in registerNewMtrUser:", error);
            throw new Error("Database error during registration update");
        }

        return { ...data, ...user };

    } catch (error) {

        console.error("Error in registerNewMtrUser:", error);
        throw new Error("Failed to register new MTR user");


    }
}