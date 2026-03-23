import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mtrCreditDeductionLogs } from "../../tables.js";

export async function storeCreditDeductionLog({
    serviceId,
    userId,
    creditsDeducted,
}) {
    try {

        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .from(mtrCreditDeductionLogs)
            .insert({
                userId,
                serviceId,
                creditsDeducted: creditsDeducted
            })
            .select()
            .single();

        if (error) {
            console.error("Supabase insert error in storeCreditDeductionLog:", error);
            throw new Error(`Error storing credit deduction log: ${error.message}`);
        }
        return data;

    } catch (error) {

        console.error("Error in storeCreditDeductionLog service:", error);
        throw error;


    }
}