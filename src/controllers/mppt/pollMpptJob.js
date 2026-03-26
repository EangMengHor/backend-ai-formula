import { getMpptJob } from "../../db/services/mppt/getMppptJob.js";
import { getQuantumRankings } from "../../db/services/mppt/getQuantumRankings.js";
import { getSessionNameBySessionId } from "../../db/services/mppt/getSessionNameBySessionId.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function pollMpptJob(req, res) {
    try {
        const { jobId } = req.params;

        if (!jobId) {
            return res.status(400).json(
                new apiError({
                    statuscode: 400,
                    message: "jobId query parameter is required"
                })
            )
        }

        const data = await getMpptJob(jobId);
        const sessionId = data?.sessionId || null;
        let quantumRankings = [];
        let sessionName = null;
        if (sessionId) {
            console.log(`[MPPT][pollMpptJob] Fetching quantum rankings for sessionId ${sessionId}`);
            [quantumRankings, sessionName] = await Promise.all([
                getQuantumRankings(sessionId),
                getSessionNameBySessionId(sessionId).catch(() => null),
            ]);
            console.log(`[MPPT][pollMpptJob] Fetched quantum rankings for sessionId ${sessionId}`, quantumRankings);
        }

        // Format branches as an array: if generalContent, keep as string; else, array of objects grouped by phase
        let formattedBranches = [];
        if (Array.isArray(data.branches)) {
            // Group by phase
            const phaseMap = {};
            data.branches.forEach(branch => {
                const phase = branch.phase;
                if (!phaseMap[phase]) phaseMap[phase] = [];
                phaseMap[phase].push(branch);
            });
            // Sort phases numerically
            const sortedPhases = Object.keys(phaseMap).sort((a, b) => Number(a) - Number(b));
            for (const phase of sortedPhases) {
                const phaseBranches = phaseMap[phase];
                // If only one branch and it has generalContent, keep as string
                if (phaseBranches.length === 1 && phaseBranches[0].generalContent) {
                    formattedBranches.push(phaseBranches[0].generalContent);
                } else {
                    // Otherwise, push array of branch objects (without generalContent if null)
                    formattedBranches.push(
                        phaseBranches.map(b => {
                            const obj = { ...b };
                            if (obj.generalContent == null) delete obj.generalContent;
                            return obj;
                        })
                    );
                }
            }
        }

        const responseData = {
            ...data,
            branches: formattedBranches,
            quantumRankings,
            sessionName,
        };

        return res.status(200).json(
            new apiResponse(200, responseData, "MPPT job fetched successfully")
        )
    } catch (error) {
        console.error("[MPPT][pollMpptJob] Error:", error.message);
        return res.status(500).json(
            new apiError({
                statuscode: 500,
                message: "Failed to poll MPPT job",
                error
            })
        )
    }
}