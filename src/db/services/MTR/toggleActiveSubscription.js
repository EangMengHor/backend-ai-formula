import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrUser } from "../../tables.js";

export async function toggleActiveSubscription(userId) {
    try {

        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(mtrUser)
            .select("isActiveSubscription")
            .eq("id", userId)
            .select("*")
            .single();

        if (error) {
            console.error("Supabase select error in toggleActiveSubscription:", error);
            throw error;
        }

        const newStatus = !data.isActiveSubscription;

        const { error: updateError } = await supabaseClient
            .from(mtrUser)
            .update({ isActiveSubscription: newStatus })
            .eq("id", userId)
            .select("*")
            .single();

        if (updateError) {
            console.error("Supabase update error in toggleActiveSubscription:", updateError);
            throw updateError;
        }

        return newStatus;
    } catch (error) {

        console.error("Error in toggleActiveSubscription service:", error);
        throw error;

    }
}