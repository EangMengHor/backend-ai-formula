import { getMpptJob } from "../../db/services/mppt/getMppptJob.js";
import { getQuantumRankings } from "../../db/services/mppt/getQuantumRankings.js";
import { getEventByScenarioId } from "../../services/blockchain/getEventsByScenarioId.js";
import { apiError } from "../../services/rest/response/apiError.response.js";

export async function getContentToDownload(req, res) {
    try {

        const { jobId } = req.body;
        if (!jobId || typeof jobId !== 'number') {
            return res.status(400).json(
                new apiError("Invalid jobId", "jobId is required and must be a number")
            );
        }

        const jobData = await getMpptJob(jobId, true);
        // const quantumRanking = await getQuantumRankings(jobData.sessionId);
        const chains = await getEventByScenarioId(jobData.scenarioId);
        if (!jobData) {
            return res.status(404).json(
                new apiError("MPPT job not found", `No MPPT job found with id ${jobId}`)
            );
        }
        console.log("Job data retrieved for download:", jobData);

        const refinedBlockchains = chains.map(chain => {
            const decision = jobData.fullDecisions.find(d => d.id === chain.extra_metadata?.i);
            console.log("Matching decision for chain event:", { chain, decision });
            return {
                decision: decision ? decision.decision : "N/A",
                signature: chain.signature,
                t: chain.timestamp_utc,
                hash: chain.event_hash
            }
        })
        // Format branches as an array: if generalContent, keep as string; else, array of objects grouped by phase
        let formattedBranches = [];
        if (Array.isArray(jobData.branches)) {
            // Group by phase
            const phaseMap = {};
            jobData.branches.forEach(branch => {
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
        const content = `
# MPPT + BQ
====

## User Prompt
${jobData.prompt}

====

## MPPT Reasoning
=====

${jobData.branches.map((branch, phaseIndex) => {
            const phaseNum = phaseIndex + 1;

            let phaseContent = `## Phase ${phaseNum}\n`;

            if (branch.generalContent) {
                phaseContent += `### ${branch.generalContent}\n\n`;
            }
            else {
                // Handle both array-of-branches and single branch cases
                const subBranches = Array.isArray(branch) ? branch : [branch];

                subBranches.forEach((sub, branchIndex) => {
                    const branchNum = branchIndex + 1;
                    phaseContent += `### Branch ${branchNum} : Title: ${sub.title ?? '—'} : Status: ${sub.status ?? '—'}\n`;
                    phaseContent += `###  Goal: ${sub.goal ?? '—'} \n`;
                    phaseContent += `Result: ${sub.result ?? '—'}\n\n`;
                });
            }


            return phaseContent;
        }).join('\n')}

====

## Final Answer
====

${jobData.answer ?? ''}

====

Key Decisions + Blockchain Events
====

${refinedBlockchains.map((event, index) => {
            const eventNum = index + 1;
            return `## Event ${eventNum}
Decision: ${event.decision ?? '—'}
Signature: ${event.signature ?? '—'}
Timestamp: ${event.t ?? '—'}
Event Hash: ${event.hash ?? '—'}`;
        }).join('\n\n')}
`.trim();
        console.log("Formatted branches for download:", formattedBranches);
        res.json({
            s: content
        })
    } catch (error) {
        console.error("Error in getContentToDownload:", error);
        res.status(500).json(
            new apiError("Failed to get content to download", error.message)
        );

    }
}