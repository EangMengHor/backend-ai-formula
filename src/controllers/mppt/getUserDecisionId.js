import { getDecisionByUserId } from "../../db/services/mppt/getDecisionByUserId.js";
import { getEventByScenarioId } from "../../services/blockchain/getEventsByScenarioId.js";
import { apiError } from "../../services/rest/response/apiError.response.js";

export async function getUserDecisionId(req, res) {
    try {
        const { userId, page = 1, limit = 10 } = req.body;

        if (!userId) {
            return res.status(400).json(
                new apiError({
                    statuscode: 400,
                    message: "userId is required in request body"
                })
            )
        }

        const dbDecision = await getDecisionByUserId(userId, { page, limit });
        console.log("[MPPT][getUserDecisionId] Fetched decisions from DB for userId", userId, dbDecision);
        const uniqueScenarioIds = [...new Set(dbDecision.decisions.map(d => d.scenarioId))];
        console.log("[MPPT][getUserDecisionId] Unique scenario IDs extracted from DB decisions", uniqueScenarioIds);
        const chains = [];
        for (const scenarioId of uniqueScenarioIds) {
            console.log(`[MPPT][getUserDecisionId] Fetching decisions for scenarioId ${scenarioId} and userId ${userId}`);
            const blockchainDecisions = await getEventByScenarioId(scenarioId);
            console.log(`[MPPT][getUserDecisionId] Fetched decisions from blockchain for scenarioId ${scenarioId} and userId ${userId}`, blockchainDecisions);
            chains.push(...blockchainDecisions);
        }
        console.log("[MPPT][getUserDecisionId] Final combined decisions for userId", userId, { dbDecisions: dbDecision, blockchainDecisions: chains });

        // map the db with chains
        const mappedDecisions = dbDecision.decisions.map(dbDec => {
            const matchingChain = chains.find(chain => chain.extra_metadata.i === dbDec.id);
            console.log(`[MPPT][getUserDecisionId] `, matchingChain, dbDec)
            return {
                ...dbDec,
                chain: matchingChain ? {
                    eId: matchingChain.event_id,
                    eHash: matchingChain.event_hash,
                    priorHash: matchingChain.prior_hash,
                    scenarioId: matchingChain.scenario_id,
                    s: matchingChain.signature,
                    id: matchingChain.extra_metadata.id
                } : null
            }
        })

        const totalPages = Math.ceil(dbDecision.total / limit);

        return res.status(200).json({
            success: true,
            data: mappedDecisions,
            pagination: {
                total: dbDecision.total,
                page,
                limit,
                totalPages,
            }
        });
    } catch (error) {
        console.error("[MPPT][getUserDecisionId] Error:", error.message);
        return res.status(500).json(
            new apiError({
                statuscode: 500,
                message: "Failed to fetch user decision IDs",
                details: error.message
            })
        )
    }
}