import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptDecisionTable } from "../../tables.js";

export async function createNewDecisions(decisions) {
    try {
        const supabase = await getSupabaseClient();

        const { data, error } = await supabase
            .from(mpptDecisionTable)
            .insert(decisions)
            .select("*");
        if (error) {
            console.log("Supabase error:", error);
            throw new Error("Failed to create new decision");
        }

        return data;
    } catch (error) {
        console.error("Error creating new decision:", error);
        throw new Error("Failed to create new decision");
    }
}