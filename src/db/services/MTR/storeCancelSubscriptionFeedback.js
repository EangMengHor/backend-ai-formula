import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_cancel_subscription_feedback } from "../../tables.js";

export async function storeCancelSubscriptionFeedback({
    userId,
    tags,
    description
}) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(MTR_cancel_subscription_feedback)
            .insert({
                userId,
                tags: Array.isArray(tags) ? tags : [],
                description: description || null
            })
            .select()
            .single();

        if (error) {
            console.error("Supabase insert error in storeCancelSubscriptionFeedback:", error);
            throw new Error(`Error storing cancel subscription feedback: ${error.message}`);
        }

        return data;
    } catch (error) {
        console.error("Error in storeCancelSubscriptionFeedback service:", error);
        throw error;
    }
}
