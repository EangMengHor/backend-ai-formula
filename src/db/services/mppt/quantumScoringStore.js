import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptQuantumRanking } from "../../tables.js";

export async function quantumScoringStore(decision, risk_tolerence, confidence_score, sessionId) {
    try {
        const supabase = await getSupabaseClient();
        const { data, error } = await supabase
            .from(mpptQuantumRanking)
            .insert([
                {
                    decisionText: decision,
                    risk_tolerence,
                    confidence: confidence_score,
                    sessionId: sessionId
                }
            ]);

        if (error) {
            console.log("Supabase error:", error);
            throw new Error("Failed to store quantum scoring");
        }
        return data;
    } catch (error) {
        console.error(`[MPPT][quantumScoringStore] Error:`, error.message);
        throw new Error("Failed to store quantum scoring");
    }

}