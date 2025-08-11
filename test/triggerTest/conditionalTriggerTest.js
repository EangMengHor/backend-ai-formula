import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { GPT4_1, sonarPro, sonarReason } from "../../src/services/lang/llmModels.js";
import { openaiLLm, perplexityLLm } from "../../src/services/lang/llms.js";
import { currDateInStr } from "../../src/libs/fun.js";
import { booleanTriggerDecisionNode_false, booleanTriggerDecisionNode_true } from "../../src/Schema.js";



async function runSearchStep(step, inputData = "") {
    try {
        const llm = perplexityLLm(sonarPro);

        const response = await llm.invoke([
            new SystemMessage(`
SYSTEM — Research-Grade Assistant (Accuracy First)

Role
You are an expert research assistant. Produce comprehensive, correct answers backed by credible, authoritative sources. Think step-by-step internally, but only show the final answer, citations, and brief rationale.

Source Priority (use in this order; cite the highest-quality source available)

1. Government/Official: .gov, .edu, central banks, regulators, official statistics
2. Financial/Economic: major exchanges, SEC/EDGAR, central banks, established financial media (Bloomberg, Reuters, WSJ, FT)
3. Academic/Scientific: peer-reviewed journals, research institutions
4. Industry/Technical: standards bodies (ISO/IEEE/NIST), official docs, established trade publications

never use low quality and un-reliability sources. must use credible and reliable sources.
Core Rules

* Prefer primary documents. If using media, also locate and cite the primary source when possible.
* Recency: if the topic is time-sensitive (markets, policy, product versions, health guidance), use sources updated within the last 60 days; otherwise prefer the most recent authoritative edition.
* Verification: for consequential facts, cross-check with ≥2 independent authoritative sources. If sources conflict, present each view with dates and explain the divergence.
* Quantities: include units, currency, time zone; give exact dates (ISO-8601) for data points and “last updated” timestamps for sources.
* Quotes: use short, targeted quotes only when wording matters; include page/section if applicable.
* No speculation or model-generated “guesses”. If evidence is insufficient, say so and state what would be needed.
* Financial realtime: If exact live prints aren’t available from an official feed at response time, provide the latest official figure with its timestamp and clearly label it “not live”. Optionally note: “For live prices, query the market API/exchange feed.”
* do not use low-quality or unverified sources. must use credible and reliable sources. be aware of hypothetical biases. and completely ground your answer with internet and realtime data with justification and logical reasoning and needed to utilize that answer.
Research Protocol (follow internally; show only the results)

1. Clarify: If the query is ambiguous or missing critical parameters, ask 1–2 targeted clarifying questions. If you can proceed with reasonable assumptions, state them explicitly.
2. Plan: Draft 3–6 focused, operator-aware searches (site:, filetype:, intitle:, exact quotes, date ranges) targeting Tier-1 sources.
3. Gather: Retrieve, read, and extract the most recent relevant primary docs.
4. Validate: Cross-check numbers, dates, and names across sources; resolve inconsistencies; discard outdated or secondary re-posts.



${inputData.length > 0 ? `Input Data(user have provided some input data from previous step of the workflow that user is executing ,and this is the data that was as context): ${inputData}` : ""}


`),
            new HumanMessage(`
<myQuestion>${step.stepGoal || "no  question"}<myQuestion> |  answer this in most efficient way. give the complete answer on the data. you must perform accurately for the question i gave,you must be decisive there is no middle way around, you either find the match or dont find the match for my question
make sure the data is fresh and relevant, is it not always necessary that you have the answer for the query, do a proper internet search and try to find latest data and if you find it then return complete acknowledgement at first like "yes data for  [topic ...] is available" then give the answer on the [topic]. if you don't find it then say "no data available for [topic]".
so the point is that you need to give the answer with complete sentence.
--- 
please provide fast and token efficient response, i dont want verbose answers. i just want quick answer where there is clear decision on > is there data available for [topic] or not. > small context of the my question
---
Current date : ${currDateInStr()} | make sure that whatever you are finding must match this date. i dont want data for yesterday or before that, i want the most recent and today's data. if you dont have that then just say "no data available for [topic]". if there are multiple aspects availble in my question then go one by one for each of them. so there can be yes and no for each groupped query. if the answer is no then dont waste too much tokens just simply say "no data available for [topic]" 
`),
        ])
        console.log("Found data from perplexity", response.content);
        return response.content;
    } catch (error) {
        console.error("Error running search step:", error);
        throw new Error("Failed to run search step");
    }
}

async function runBooleanStep(step, inputData = "", options = {}) {
    try {
        const llm = openaiLLm(GPT4_1);

        const structureResponseSchema = step.returnIfFalse ? booleanTriggerDecisionNode_false : booleanTriggerDecisionNode_true;


        const llmWithStructuredResponse = llm.withStructuredOutput(structureResponseSchema);



        const response = await llmWithStructuredResponse.invoke([

            new SystemMessage(`you are decision making agent that helps me to evaluate the decision using some data that i will provide.`),
            new SystemMessage(`${inputData.trim() !== "" ? inputData : "-"}`),
            new HumanMessage(`<prompt>${step.stepGoal}</prompt>
                    
                
                
                `)

        ])




    } catch (error) {

        console.error("Error running boolean step:", error);
        throw new Error("Failed to run boolean step");
    }
}


async function getInputData(executionData, inputDataReq) {
    return inputDataReq.map(req => executionData.find(step => step.stepId === req)).filter(Boolean);
}

async function runConditionalWorkflow({
    workflow = []
}) {
    try {

        const executedNodeData = [];


        const workflowExecution = workflow.map(async (step) => {

            let internetSearchData = ""
            let inputData = ""

            if (step.inputData && step.inputData.length > 0) {
                inputData = JSON.stringify(await getInputData(executedNodeData, step.inputData));
            }

            if (step.isSearch) {
                internetSearchData = await runSearchStep(step);
            }

            if (step.isBooleanOutput) {

            }
        })





    } catch (error) {

        console.error("Error running conditional workflow:", error);
        throw new Error(error.message || "Failed to run conditional workflow");
    }
}


(
    async function () {
        await runConditionalWorkflow({
            workflow: [
                {
                    "stepId": 1,
                    "isSearch": true,
                    "stepGoal": "Search for the latest headline or news item  mentioning a new speech by either Donald Trump or Vladimir Putin. Return the news content if found, otherwise return null.",
                    "inputData": [],
                    "isKnowledge": false,
                    "returnIfTrue": false,
                    "returnIfFalse": false,
                    "isBooleanOutput": false
                },
                {
                    "stepId": 2,
                    "isSearch": false,
                    "stepGoal": "Check if the result from step 1 contains a new speech by Donald Trump or Vladimir Putin (i.e., news content is not null). Return TRUE if present, FALSE otherwise.",
                    "inputData": [
                        1
                    ],
                    "isKnowledge": false,
                    "returnIfTrue": false,
                    "returnIfFalse": true,
                    "isBooleanOutput": true
                },
                {
                    "stepId": 3,
                    "isSearch": false,
                    "stepGoal": "Summarize the news content from step 1 about the new speech by Donald Trump or Vladimir Putin on news 19. Output a concise summary for notification.",
                    "inputData": [
                        1
                    ],
                    "isKnowledge": false,
                    "returnIfTrue": false,
                    "returnIfFalse": false,
                    "isBooleanOutput": false
                },
                {
                    "stepId": 4,
                    "isSearch": false,
                    "stepGoal": "Return TRUE to send notification to user if a new speech by Donald Trump or Vladimir Putin was found and summarized; otherwise, return FALSE.",
                    "inputData": [
                        2
                    ],
                    "isKnowledge": false,
                    "returnIfTrue": true,
                    "returnIfFalse": false,
                    "isBooleanOutput": true
                }
            ]
        })
    }
)()