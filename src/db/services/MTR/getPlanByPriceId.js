import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrPlan } from "../../tables.js";

export async function getPlanByPriceId(priceId) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(mtrPlan)
            .select("planId,creditToGrant,type,title")
            .eq("planId", priceId)
            .single();

        if (error) {
            console.error("Supabase select error in getPlanByPriceId:", error);
            throw error;
        }

        if (!data) {
            throw new Error("Plan not found with the provided price ID");
        }

        return data;

    } catch (error) {
        console.error("Error in getPlanByPriceId service:", error);
        throw error;
    }
}