import { createNewJobForAutomationId } from "../../../../../db/services/agenticAutomation/createNewJobForAutomationId.js";
import { getArcsKnowledgeFromCache } from "../../../../../db/services/agenticAutomation/getArcsKnowledgeFromCache.js";
import { getAutomationDataById } from "../../../../../db/services/agenticAutomation/getAutomationDataById.js";
import { markJobAsError } from "../../../../../db/services/agenticAutomation/markJobAsError.js";
import { storeArcsKnowledgeInCache } from "../../../../../db/services/agenticAutomation/storeArcsKnowledgeInCache.js";
import { getKnowledge } from "../../../../knowledge/getKnowledgeModule.js";
import { automation } from "../../../../lang/automation/automation.js";

export async function triggerNewJob(req, res) {
    // export async function triggerNewJob(automationId) {
    try {
        const { automationId } = req.body;
        const newJob = await createNewJobForAutomationId(automationId);
        if (!automationId || automationId === "" || newJob === null || !newJob) {
            return res.status(400).json({ error: "Automation ID is required" });
        }
        let automationData = await getAutomationDataById(automationId);
        console.log("Automation Data:", automationData);
        // knowledge
        const knowledge = await getArcsKnowledgeFromCache(automationId);
        let arcsKnowledge = null;
        if (
            !knowledge ||
            Object.keys(knowledge).length === 0 ||
            JSON.stringify(knowledge).length < 20000
        ) {
            console.log("No knowledge found in cache for ID 11");
            const newKnowledge = await getKnowledge(
                automationData.task +
                "get me large knowledge for this. keep node selection criteria bit low and select more nodes to get higher rate of data. keep it in medium size. like less then 50 nodes."
            );
            console.log("New knowledge fetched:", newKnowledge);
            await storeArcsKnowledgeInCache(automationId, newKnowledge);
            arcsKnowledge = JSON.stringify(newKnowledge);
        } else {
            console.log("Knowledge found in cache for ID 11:", knowledge);
            arcsKnowledge = JSON.stringify(knowledge);
        }
        automationData = {
            ...automationData,
            jobId: newJob.id,
            knowledge: arcsKnowledge,
        };
        console.log(arcsKnowledge.length, "asdasdjas");
        console.log(automationData, "is the data thatr we have ")
        const agenticAutomationService = automation(automationData)
        return res.status(200).json({
            message: "New job triggered successfully",
            id: newJob.id,
        });
    } catch (error) {
        console.error("Error triggering new job:", error);
        // res.status(500).json({ error: `Failed to trigger new job: ${error.message}` });
    }
}

function retry(fn, maxRetry, jobId) {
    return async function (...args) {
        let attempts = 0;
        const maxAttempts = maxRetry || 3; // Default to 3 attempts if not specified
        while (attempts < maxAttempts) {
            try {
                return await fn(...args);
            } catch (error) {
                attempts++;
                if (attempts >= maxAttempts) {
                    // await markJobAsError()
                    throw error; // Rethrow the error after max attempts
                }
            }
        }
    };
}
