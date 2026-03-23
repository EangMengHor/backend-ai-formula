import axios from "axios";
import envVariables from "../../config/envConfig.js";

export async function queryDecision(decision, risk_tolerence) {
    try {
        const decisionResult = await axios.post(`${envVariables.QUANTUM_URL}/api/v1/query`, {
            query: decision,
            risk_tolerence: risk_tolerence
        });
        if (!decisionResult || decisionResult.data.status !== "success") {
            throw new Error("Failed to query decision: " + (decisionResult?.data?.message || "Unknown error"));
        }
        return decisionResult.data.confidence_score;
    } catch (error) {
        console.error("[MPPT][queryDecision] Error:", error.message);
        throw new Error("Failed to query decision");
    }
}