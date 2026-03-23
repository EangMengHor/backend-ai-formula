import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { MTR_taxfilling } from "../../tables.js";

export async function appendReviewSuggestions(jobId, suggestion, formName) {
    try {
        const supabase = await getSupabaseClient();

        const { data: existingData, error: fetchError } = await supabase
            .from(MTR_taxfilling)
            .select("reviewSuggestedByAI")
            .eq("id", jobId)
            .single();

        if (fetchError) {
            throw fetchError;
        }

        const updatedSuggestions = existingData.reviewSuggestedByAI || [];
        updatedSuggestions.push({ formName, suggestion, date: new Date().toISOString() });

        const { error: updateError } = await supabase
            .from(MTR_taxfilling)
            .update({ reviewSuggestedByAI: updatedSuggestions })
            .eq("id", jobId);

        if (updateError) {
            throw updateError;
        }

        return true;
    } catch (error) {
        throw error;
    }
}