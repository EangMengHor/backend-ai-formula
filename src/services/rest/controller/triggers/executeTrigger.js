// {
//     "trigger": {
//         "id": 33,
//             "type": "conditional",
//                 "name": "Donald Trump/Vladimir Putin Speech News Alert",
//                     "createdAt": null,
//                         "outputformat": "report",
//                             "prompt": "when donald trump new speech comes on news 19 then sent me summary.",
//                                 "userId": "ad4c30fb-869a-47da-b1d1-5836838f7d1c",
//                                     "lastRun": null,
//                                         "priority": 0.2,
//                                             "isAgentInvokation": false,
//                                                 "nextRun": "2025-08-10T19:17:40.741+00:00"
//     },
//     "conditionalTriggerData": {
//         "id": 11,
//             "workflow": [
//                 {
//                     "stepId": 1,
//                     "isSearch": true,
//                     "stepGoal": "Search for the latest headline or news item from 'news 19' mentioning a new speech by either Donald Trump or Vladimir Putin. Return the news content if found, otherwise return null.",
//                     "inputData": [],
//                     "isKnowledge": false,
//                     "terminateWorkflowIfTrue": false,
//                     "returnIfFalse": false,
//                     "isBooleanOutput": false
//                 },
//                 {
//                     "stepId": 2,
//                     "isSearch": false,
//                     "stepGoal": "Check if the result from step 1 contains a new speech by Donald Trump or Vladimir Putin (i.e., news content is not null). Return TRUE if present, FALSE otherwise.",
//                     "inputData": [
//                         1
//                     ],
//                     "isKnowledge": false,
//                     "terminateWorkflowIfTrue": false,
//                     "returnIfFalse": true,
//                     "isBooleanOutput": true
//                 },
//                 {
//                     "stepId": 3,
//                     "isSearch": false,
//                     "stepGoal": "Summarize the news content from step 1 about the new speech by Donald Trump or Vladimir Putin on news 19. Output a concise summary for notification.",
//                     "inputData": [
//                         1
//                     ],
//                     "isKnowledge": false,
//                     "terminateWorkflowIfTrue": false,
//                     "returnIfFalse": false,
//                     "isBooleanOutput": false
//                 },
//                 {
//                     "stepId": 4,
//                     "isSearch": false,
//                     "stepGoal": "Return TRUE to send notification to user if a new speech by Donald Trump or Vladimir Putin was found and summarized; otherwise, return FALSE.",
//                     "inputData": [
//                         2
//                     ],
//                     "isKnowledge": false,
//                     "terminateWorkflowIfTrue": true,
//                     "returnIfFalse": false,
//                     "isBooleanOutput": true
//                 }
//             ],
//                 "triggerId": 33
//     }
// } 

import { changeTriggerStatus } from "../../../../db/services/trigger/changeTriggerStatus.js";
import { storeTriggerLogs } from "../../../../db/services/trigger/storeTriggerLogs.js";
import { triggerEmailTemplate } from "../../../emails/triggerEmailTemplate.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";
import { runConditionalWorkflow } from "./modules/runConditionalWorkflow.js";

async function waitAndChangeStatus(triggerId, delay) {
    await new Promise(resolve => setTimeout(resolve, delay));
    await changeTriggerStatus(triggerId, false);
}


export async function executeConditionalTrigger(req, res) {
    try {
        const { triggerData } = req.body;

        const result = await runConditionalWorkflow({
            workflow: triggerData?.conditionalTriggerData?.workflow || [],
            outputFormat: triggerData?.trigger?.outputFormat || "text"
        });

        console.log("Executing conditional trigger with data:", result);
        const isTrigger = result && result.executedNodeData && result.executedNodeData.some(log => log.isTriggered);
        if (isTrigger) {
            waitAndChangeStatus(triggerData?.trigger?.id || "", 1000 * 60 * 15); // 15 minutes
        }
        else {
            waitAndChangeStatus(triggerData?.trigger?.id || "", 1000 * 60 * 2); // 2 minutes
        }
        await storeTriggerLogs(triggerData?.trigger?.id || "", result.executedNodeData || []);

        console.log(result);
        // await triggerEmailTemplate({
        //     header: 
        // })


        return res.status(200).json(
            new apiResponse(200, result, "Conditional trigger executed successfully !")
        )
    } catch (error) {
        console.error("Error executing trigger:", error.message, error);
        return res.status(500).json(
            new apiError(500, `Internal Server Error While executing the trigger ${error.message}`)
        );
    }
}