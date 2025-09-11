
(
    async function () {
        console.log(await runConditionalWorkflow({
            workflow: [
                {
                    "isSearch": true,
                    "isKnowledge": false,
                    "stepGoal": "Fetch the latest live Bitcoin (BTC-USD) price with exact current value.",
                    "isBooleanOutput": false,
                    "terminateWorkflowIfFalse": false,
                    "terminateWorkflowIfTrue": false,
                    "stepId": 1,
                    "inputData": []
                },
                {
                    "isSearch": true,
                    "isKnowledge": false,
                    "stepGoal": "Fetch the latest 24h percent change for Bitcoin (BTC-USD) as a signed numeric value (e.g., +1.23%).",
                    "isBooleanOutput": false,
                    "terminateWorkflowIfFalse": false,
                    "terminateWorkflowIfTrue": false,
                    "stepId": 2,
                    "inputData": []
                },
                {
                    "isSearch": false,
                    "isKnowledge": false,
                    "stepGoal": "Summarize the exact BTC price from step 1 and exact 24h change from step 2 in a single JSON line for the decision step.",
                    "isBooleanOutput": false,
                    "terminateWorkflowIfFalse": false,
                    "terminateWorkflowIfTrue": false,
                    "stepId": 3,
                    "inputData": [1, 2]
                },
                {
                    "isSearch": false,
                    "isKnowledge": false,
                    "stepGoal": "Return TRUE if 24h change from step 2 >= +0.1% otherwise return FALSE.",
                    "isBooleanOutput": true,
                    "terminateWorkflowIfFalse": false,
                    "terminateWorkflowIfTrue": true,
                    "stepId": 4,
                    "inputData": [1, 2, 3]
                }
            ],
            outputFormat: "give me data change in list format every time, 2 items : 1. price change 2. 24h change"
        }))

        // wait
        await new Promise(resolve => setTimeout(resolve, 100000));
    }
)()
