import { getSupabaseClient } from "../../../connections/connectdb.db.js";
import { MTR_api_users } from "../../../tables.js";

export async function deductDeveloperCredits({
    developerId,
    creditsToDeduct
}) {
    try {

        const supabaseClient = await getSupabaseClient();

        const { data: existingDeveloper, error: fetchError } = await supabaseClient
            .from(MTR_api_users)
            .select("credits")
            .eq("id", developerId)
            .single();


        if (fetchError || !existingDeveloper) {
            console.error("Error fetching developer data:", fetchError);
            throw fetchError;
        }


        const currentCredits = existingDeveloper.credits || 0;

        if (currentCredits < creditsToDeduct) {
            throw new Error("Insufficient credits");
        }

        const newCreditBalance = currentCredits - creditsToDeduct;

        const { data: updateData, error: updateError } = await supabaseClient
            .from(MTR_api_users)
            .update({ credits: newCreditBalance })
            .eq("id", developerId)
            .single();
        if (updateError) {
            console.error("Error updating developer credits:", updateError);
            throw updateError;
        }
        return updateData;

    } catch (error) {
        console.error("Error deducting developer credits:", error);
        throw error;


    }
}