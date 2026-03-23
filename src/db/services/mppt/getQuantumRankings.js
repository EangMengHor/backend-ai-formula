import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { mpptQuantumRanking } from "../../tables.js";

export async function getQuantumRankings(sessionId) {
    try {
        const supabase = await getSupabaseClient();
        const { data, error } = await supabase
            .from(mpptQuantumRanking)
            .select("id, created_at, decisionText, confidence, risk_tolerence")
            .eq("sessionId", sessionId)
            .order("created_at", { ascending: false });

        if (error) {
            console.log("Supabase error:", error);
            throw new Error("Failed to fetch quantum rankings");
        }
        return data ?? [];
    } catch (error) {
        console.error(`[MPPT][getQuantumRankings] Error:`, error.message);
        throw new Error("Failed to fetch quantum rankings");
    }
}
