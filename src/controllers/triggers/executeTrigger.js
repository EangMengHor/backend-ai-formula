
import { changeTriggerStatus } from "../../db/services/trigger/changeTriggerStatus.js";
import { storeTriggerLogs } from "../../db/services/trigger/storeTriggerLogs.js";
import { storeTriggerOutput } from "../../db/services/trigger/storeTriggerOutput.js";
import { triggerEmailTemplate } from "../../services/emails/triggerEmailTemplate.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { runConditionalWorkflow } from "./modules/runConditionalWorkflow.js";
import { waitAndChangeStatus } from "./modules/waitAndChangeTriggerStatus.js";



export async function executeConditionalTrigger(req, res) {
    const { triggerData } = req.body;
    try {

        const result = await runConditionalWorkflow({
            workflow: triggerData?.conditionalTriggerData?.workflow || [],
            outputFormat: triggerData?.trigger?.outputformat || "text"
        });

        console.log("Executing conditional trigger with data:", result);
        const isTrigger = result && result.executedNodeData && result.executedNodeData.some(log => log.isTriggered);
        if (isTrigger) {
            await triggerEmailTemplate({
                header: result?.title || "Conditional Trigger Notification",
                citations: result?.citations || [],
                content: result?.content || "",
                email: triggerData?.trigger?.email || ""
            })
            // Fire-and-forget: start background status change after 15 minutes
            // TODO: change the value to 15 minutes
            waitAndChangeStatus(triggerData?.trigger?.id || "", 1000 * 60 * 15).catch(console.error);
        }
        else {
            // Fire-and-forget: start background status change after 10 seconds
            waitAndChangeStatus(triggerData?.trigger?.id || "", 1000 * 10).catch(console.error);
        }

        // store the log and output if any 

        const logData = await storeTriggerLogs(triggerData?.trigger?.id || "", result.executedNodeData || []);

        if (isTrigger) {
            // store the output
            const outputLog = await storeTriggerOutput({
                triggerId: triggerData?.trigger?.id || "",
                triggerLogId: logData?.id || 0,
                output: result?.content || "",
                citations: result?.citations || [],
                images: [],
                title: result?.title || ""
            })
            console.log(`stored and logged ${logData.id} ${outputLog.id}`)
        }

        console.log(result, "Conditional trigger executed successfully !", triggerData);

        return res.status(200).json(
            new apiResponse(200, result, "Conditional trigger executed successfully !")
        )
    } catch (error) {

        console.error("Error executing trigger:", error.message, error);
        waitAndChangeStatus(triggerData?.trigger?.id || "", 1000 * 10).catch(console.error);
        return res.status(500).json(
            new apiError(500, `Internal Server Error While executing the trigger ${error.message}`)
        );
    }
}