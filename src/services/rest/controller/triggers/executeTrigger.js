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




// {
//   title: 'Bitcoin (BTC-USD) Price Update and 24h Change',
//   content: 'As of August 13, 2025, the latest live price for Bitcoin (BTC-USD) is $119,546 (Trading Economics). Over the last 24 hours, Bitcoin has increased by +0.3%. This 24h change meets the threshold condition (>= +0.1%).',
//   citations: [
//     'https://tradingeconomics.com/btcusd:cur',
//     'https://www.coinbase.com/price/bitcoin',
//     'https://charts.bitbo.io/price/',
//     'https://markets.businessinsider.com/currencies/btc-usd',
//     'https://www.coingecko.com/en/coins/bitcoin/usd',
//     'https://changelly.com/blog/bitcoin-price-prediction/',
//     'https://www.statista.com/statistics/326707/bitcoin-price-index/'
//   ],
//   isTriggered: true,
//   executedNodeData: [
//     {
//       stepId: 1,
//       internetSearchData: '**Bitcoin (BTC-USD) latest price:** $119,546 (as of August 13, 2025, Trading Economics live feed)[1].  \n' +
//         '**Note:** Other recent sources show $119,536.57 (Coinbase, July 14, 2025)[2], $118,838.03 (Bitbo, time of page load)[3], and $119,219 (CoinGecko, August 13, 2025)[5].  \n' +
//         '**Trading Economics provides the most up-to-date live value at this moment.**',
//       booleanStepAnswer: false,
//       isTriggered: false,
//       content: '',
//       stepType: 'SEARCH',
//       stepGoal: 'Fetch the latest live Bitcoin (BTC-USD) price with exact current value.'
//     },
//     {
//       stepId: 2,
//       internetSearchData: '**Latest 24h percent change for Bitcoin (BTC-USD):** **+0.3%** (as of August 13, 2025, per CoinGecko)[5].',
//       booleanStepAnswer: false,
//       isTriggered: false,
//       content: '',
//       stepType: 'SEARCH',
//       stepGoal: 'Fetch the latest 24h percent change for Bitcoin (BTC-USD) as a signed numeric value (e.g., +1.23%).'
//     },
//     {
//       stepId: 3,
//       internetSearchData: '',
//       booleanStepAnswer: false,
//       isTriggered: false,
//       content: '{"BTC_price_usd": 119546, "BTC_24h_change_percent": 0.3}',
//       stepType: 'NORMAL',
//       stepGoal: 'Summarize the exact BTC price from step 1 and exact 24h change from step 2 in a single JSON line for the decision step.'
//     },
//     {
//       stepId: 4,
//       internetSearchData: '',
//       booleanStepAnswer: true,
//       isTriggered: true,
//       content: 'The 24h percent change for Bitcoin (BTC-USD) is +0.3% according to step 2. The condition requires the 24h change to be greater than or equal to +0.1%. Since 0.3% is greater than 0.1%, the condition is satisfied. Therefore, the result is TRUE.',
//       stepType: 'BOOLEAN',
//       stepGoal: 'Return TRUE if 24h change from step 2 >= +0.1% otherwise return FALSE.'
//     }
//   ]
// }
import { changeTriggerStatus } from "../../../../db/services/trigger/changeTriggerStatus.js";
import { storeTriggerLogs } from "../../../../db/services/trigger/storeTriggerLogs.js";
import { storeTriggerOutput } from "../../../../db/services/trigger/storeTriggerOutput.js";
import { triggerEmailTemplate } from "../../../emails/triggerEmailTemplate.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";
import { runConditionalWorkflow } from "./modules/runConditionalWorkflow.js";
import { waitAndChangeStatus } from "./modules/waitAndChangeTriggerStatus.js";



export async function executeConditionalTrigger(req, res) {
    try {
        const { triggerData } = req.body;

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
            waitAndChangeStatus(triggerData?.trigger?.id || "", 1000 * 60 * 3).catch(console.error);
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
        return res.status(500).json(
            new apiError(500, `Internal Server Error While executing the trigger ${error.message}`)
        );
    }
}