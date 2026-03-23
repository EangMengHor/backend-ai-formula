import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrCreditDeductionLogs, mtrUser } from "../../tables.js";

export async function updateFreeCredits(userId, mainCredits, additionalCredits, isTrialCreditsDeducted, freeCredits) {
    try {
        // Assuming you have a function to get the Supabase client
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(mtrUser)
            .update({
                credits: mainCredits,
                additionalCredits: additionalCredits,
                isTrialCreditsDeducted: isTrialCreditsDeducted
            })
            .eq("id", userId);

        const { data: log, error: logError } = await supabaseClient
            .from("MTR_price_logs")
            .insert([
                {
                    userId,
                    log: `Removed Free Credits - Reason: Trial Expired, Removed Free Credits: ${freeCredits}, New Main Credits: ${mainCredits}, New Additional Credits: ${additionalCredits}`
                }
            ])
        if (error || logError) {
            throw error;
        }
        return data;
    } catch (error) {
        console.error("Error updating free credits:", error);
        throw error;
    }
}