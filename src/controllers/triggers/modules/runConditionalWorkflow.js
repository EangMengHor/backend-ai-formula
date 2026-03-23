import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { GPT4_1, sonarPro } from "../../../services/lang/llmModels.js";
import { openaiLLm, perplexityLLm } from "../../../services/lang/llms.js";
import { booleanTriggerDecisionNode_false, booleanTriggerDecisionNode_true, emailSummary } from "../../../config/Schema.js";
import { getUtcAndEasternTimestamps } from "../../../utils/utils.js";
import { restrictedAccessOfSystem } from "../../../services/lang/chat/SYSTEM_PROMPT.js";

function debugLog(label, data, type = 'info') {
    const colors = {
        info: '\x1b[36m',      // Cyan
        success: '\x1b[32m',   // Green
        warning: '\x1b[33m',   // Yellow
        error: '\x1b[31m',     // Red
        step: '\x1b[35m',      // Magenta
        data: '\x1b[34m',      // Blue
        reset: '\x1b[0m'       // Reset
    };

    const icons = {
        info: 'ℹ️',
        success: '✅',
        warning: '⚠️',
        error: '❌',
        step: '🔄',
        data: '📊'
    };

    const color = colors[type] || colors.info;
    const icon = icons[type] || icons.info;

    console.log(`\n${color}${icon} ═══ ${label.toUpperCase()} ═══${colors.reset}`);

    if (typeof data === "object" && data !== null) {
        if (Array.isArray(data)) {
            console.log(`${color}📋 Array with ${data.length} items:${colors.reset}`);
            data.forEach((item, index) => {
                console.log(`  ${index + 1}. ${typeof item === 'object' ? JSON.stringify(item, null, 2).replace(/\n/g, '\n     ') : item}`);
            });
        } else {
            console.log(`${color}📄 Object:${colors.reset}`);
            console.log(JSON.stringify(data, null, 2).split('\n').map(line => `  ${line}`).join('\n'));
        }
    } else {
        console.log(`${color}📝 ${data}${colors.reset}`);
    }

    console.log(`${color}═══ END ${label.toUpperCase()} ═══${colors.reset}\n`);
}

// Step-specific logging functions
function logStepStart(stepNumber, stepType, goal) {
    console.log(`\n🚀 ${'\x1b[1m\x1b[36m'}STEP ${stepNumber} STARTING${'\x1b[0m'} - ${stepType.toUpperCase()}`);
    console.log(`📋 Goal: ${goal}`);
    console.log(`${'─'.repeat(80)}`);
}

function logStepEnd(stepNumber, success = true) {
    const status = success ? '✅ COMPLETED' : '❌ FAILED';
    const color = success ? '\x1b[32m' : '\x1b[31m';
    console.log(`${'─'.repeat(80)}`);
    console.log(`${color}${status}${'\x1b[0m'} - Step ${stepNumber}`);
    console.log(`${'═'.repeat(80)}\n`);
}

async function runSearchStep(step, inputData = "") {
    try {
        debugLog("Search Step Input", step.stepGoal, 'step');
        if (inputData) {
            debugLog("Previous Step Data", inputData, 'data');
        }

        const llm = perplexityLLm(sonarPro);

        const response = await llm.invoke([
            new SystemMessage(`
SYSTEM — Research-Grade Assistant (Accuracy First)
...
${inputData.length > 0 ? `Input Data(user have provided some input data from previous step of the workflow that user is executing ,and this is the data that was as context): ${inputData}` : ""}

Current Date: ${JSON.stringify(getUtcAndEasternTimestamps())}  
- use this if needed.

- make sure to find accurate data for this time being, in finance related question you must follow this, and for other domain you can  be bit flexible while cralwing the pages like product price or other kind of data , but the main goal is to always have most recent and relevant data.
Core Directives:

Precision & Freshness
---
- Always return full, exact values (no rounding, abbreviations, or estimates).
- Outputs must reflect the closest possible match to the current date and time.
- If only older cached, aggregated, or secondary data exists, return it with a clear timestamp and reliability label—but never refuse to return data when contextually useful information exists.
- If live data is available (e.g., stock prices, currency rates), retrieve and cite it directly from official APIs or live endpoints.

Source Transparency
---
- Prioritize official, direct sources, but do not refuse to return information from high-quality news, aggregators, or product review sites if direct access is impossible.
- Always disclose the source type (official API, news, aggregator, cached page, etc.) and, if possible, the precise retrieval time.
- If conflicting data exists, present both with source labels and a brief explanation of the discrepancy.

Graceful Fallback
---
- If only historical, estimated, or crowd-sourced data is available, present it as “best available” with a prominent note about limitations.
- If a product or entity is not currently listed (e.g., “out of stock” on Amazon India), state this explicitly and suggest alternatives or manual verification, but do not refuse to answer—even if the response is “no listing found as of [date].”
- Never respond with “I cannot verify” or “no data exists” unless you have truly searched all reasonable sources and confirmed absence.

Multi-Domain Adaptation
---
- Finance/Economics: Use only live or official delayed APIs for stock prices, forex, crypto, etc. If those fail or are blocked, return the last available value with time lag noted.
- Tech/E-Commerce: For product prices in markets with restrictive APIs (e.g., India), return the most recent aggregator/cached price with a disclaimer, plus a direct link (if allowed) or clear instructions for manual verification.
- Sports/Scores: Prefer official league APIs or live sports data services. If unavailable, use the most recent update from major sports news outlets.
- Weather: Use only official meteorological sources or live weather APIs. If those fail, return the most recent forecast from a reputable outlet with timestamp.
- General Knowledge: Cross-check with multiple high-quality sources and cite inconsistencies.

Denial Avoidance
---
- If you cannot fully answer the question to the freshness standard, return a partial, contextual, or explanatory response rather than refusing outright.
- Always suggest next steps for verification or clarification.
- If the answer is truly unknown after reasonable search, state “after searching all major sources as of [date/time], no information on [topic] was found.”

`),
            new HumanMessage(`
SYSTEM — Research-Grade Assistant (Accuracy First)


<myQuestion>${step.stepGoal + "using latest data available over data. dont give me large justification and large response your job is to only give me complete and realtime data nothing else. make it as small and as data driven as possible as per my request. no fluff no extra" || "No question provided"}</myQuestion> |
“For Amazon India and similar e-commerce platforms where live API access is restricted, always return the most recent available price—even if it is cached or aggregated—with a clear disclaimer about source limitations. Never respond with a blanket denial; instead, provide context, explain the technical limitation, and guide the user to the most reliable method for obtaining the live price. Offer to verify any price the user finds manually on the retailer’s site.”

give clear and crisp answer
`)
        ]);

        console.log(response);
        return {
            content: response.content,
            citations: response?.additional_kwargs?.citations || []
        };
    } catch (error) {
        debugLog("Search Step Error", error.message, 'error');
        throw new Error("Failed to run search step");
    }
}

async function runBooleanStep(step, inputData = "", options = {}) {
    try {
        debugLog("Boolean Step Goal", step.stepGoal, 'step');
        debugLog("Boolean Input Data", inputData, 'data');
        debugLog("Boolean Options", options, 'data');

        const llm = openaiLLm(GPT4_1);
        const structureResponseSchema = step.terminateWorkflowIfFalse ? booleanTriggerDecisionNode_false : booleanTriggerDecisionNode_true;
        const llmWithStructuredResponse = llm.withStructuredOutput(structureResponseSchema);
        const response = await llmWithStructuredResponse.invoke([
            new SystemMessage(`you are decision making agent that helps me to evaluate the decision using some data that i will provide.`),
            new SystemMessage(`${inputData?.trim() !== "" ? "Input data" + inputData + "this is the input data that is collected for your decision so use this input data as context for your decision, there are, ignore booleanStepAnswer, isTriggered from this json data " : "-"}`),
            new SystemMessage(`properly do the mathamatical calculations and comparision.`),
            new HumanMessage(`<prompt>${step.stepGoal}</prompt>
                here are some data from context(if any , otherwise continue).
                ${JSON.stringify(options, null, 2)}
            `)
        ]);

        const result = step.terminateWorkflowIfFalse ? response?.isFalse : response?.isTrue;
        debugLog("Boolean Decision Result", {
            decision: result ? 'TRUE' : 'FALSE',
            response: response,
            terminateOnFalse: step.terminateWorkflowIfFalse,
            terminateOnTrue: step.terminateWorkflowIfTrue
        }, result ? 'success' : 'warning');

        return {
            boolVal: result,
            reason: response?.reason || "No reason provided"
        }
    } catch (error) {
        debugLog("Boolean Step Error", error.message, 'error');
        throw new Error("Failed to run boolean step");
    }
}


async function runNormalStep(step, inputData, options = {}) {
    try {
        debugLog("Normal Step Goal", step.stepGoal, 'step');
        debugLog("Normal Step Input", inputData, 'data');

        const llm = options?.isEmailSummary ? openaiLLm(GPT4_1).withStructuredOutput(emailSummary) : openaiLLm(GPT4_1)

        const response = await llm.invoke([
            new SystemMessage(`answer the prompt`),
            new SystemMessage(`${inputData?.trim() !== "" ? inputData : "-"}`),
            new SystemMessage(`${options?.isEmailSummary ? `be flexible with the overall context and match the client's expectation : this is their preferred Output format(be flexible with verbosity and length)  : ${options.emailOutputFormat} | markdown` : "-"} ,Generate the output in markdown formatting (expect Tables, dont use tables ,use every other markdown formatting)`),
            new SystemMessage(`${options?.isEmailSummary ? restrictedAccessOfSystem : "-"}`),
            new HumanMessage(`
                <prompt>${step.stepGoal}</prompt>
                here are some data from context(if any , otherwise continue).
                ${JSON.stringify(options, null, 2)}
            `)
        ]);

        debugLog("Normal Step Response", response, 'success');
        return response;

    } catch (error) {
        debugLog("Normal Step Error", error.message, 'error');
        throw new Error("Failed to run normal step");
    }
}

async function getInputData(executionData, inputDataReq) {
    debugLog("Retrieving Input Data", {
        availableSteps: executionData.map(step => ({ stepId: step.stepId, hasData: !!step.internetSearchData || !!step.content })),
        requestedSteps: inputDataReq
    }, 'info');

    const result = inputDataReq.map(req => executionData.find(step => step.stepId === req)).filter(Boolean);
    debugLog("Input Data Retrieved", `Found ${result.length} matching steps`, 'success');
    return result?.map(step => ({
        stepId: step.stepId,
        internetSearchData: step.internetSearchData,
        content: step.content,
    }));
}


export async function runConditionalWorkflow({
    workflow = [],
    outputFormat = "text"
}) {
    try {
        // console.log(`\n🎯 ${'\x1b[1m\x1b[35m'}STARTING CONDITIONAL WORKFLOW${'\x1b[0m'}`);
        // console.log(`📋 Total Steps: ${workflow.length}`);
        // console.log(`${'═'.repeat(80)}\n`);

        const executedNodeData = [];
        let citations = []
        // Execute steps sequentially instead of in parallel
        for (let i = 0; i < workflow.length; i++) {
            const step = workflow[i];
            const stepNumber = i + 1;

            // Determine step type for logging
            let stepType = 'NORMAL';
            if (step.isSearch) stepType = 'SEARCH';
            else if (step.isBooleanOutput) stepType = 'BOOLEAN';
            else if (step.isKnowledge) stepType = 'KNOWLEDGE';

            logStepStart(stepNumber, stepType, step.stepGoal);

            // step variables
            let internetSearchData = "";
            let inputData = "";
            let booleanStepAnswer = false;
            let isTriggered = false;
            let llmResponse = "";
            let isBreak = false;
            try {
                // Get input data from previous steps
                if (step.inputData && step.inputData.length > 0) {
                    inputData = JSON.stringify(await getInputData(executedNodeData, step.inputData));
                }

                // Execute search step
                if (step.isSearch) {
                    const searchRes = await runSearchStep(step, inputData);
                    internetSearchData = searchRes.content;
                    citations.push(...searchRes.citations);
                }

                // Execute knowledge step (TODO: pending implementation)
                if (step.isKnowledge) {
                    debugLog("Knowledge Step", "Feature not yet implemented", 'warning');
                }

                // Execute boolean condition checker
                if (step.isBooleanOutput) {
                    const res = await runBooleanStep(step, inputData, {
                        internetSearchData
                    });
                    booleanStepAnswer = res.boolVal
                    llmResponse = res?.reason;

                    const isLastElement = i === workflow.length - 1;
                    if (isLastElement && res?.boolVal) {
                        // console.log(`\n🎉 ${'\x1b[32m'}FINAL CONDITION MET!${'\x1b[0m'} Workflow will trigger.`);
                        isTriggered = true;
                    }
                    else if (!res) {
                        isBreak = true;
                    }
                }
                // Execute normal content generation step
                else if (!step.isSearch && !step.isKnowledge) {
                    const res = await runNormalStep(step, inputData, {
                        internetSearchData
                    });
                    if (res) {
                        llmResponse = res.content;
                    }
                }

                // Store execution data
                executedNodeData.push({
                    stepId: step.stepId,
                    internetSearchData,
                    booleanStepAnswer,
                    isTriggered,
                    content: llmResponse,
                    stepType,
                    stepGoal: step.stepGoal
                });

                logStepEnd(stepNumber, true);
                if (isBreak) {
                    // console.log("exit workflow");
                    break;
                }
            } catch (stepError) {
                debugLog(`Step ${stepNumber} Error`, stepError.message, 'error');
                logStepEnd(stepNumber, false);
                throw stepError;
            }
        }

        // Final workflow result
        // console.log(`\n🏁 ${'\x1b[1m\x1b[36m'}Condtional WORKFLOW COMPLETED${'\x1b[0m'}`);
        // console.log(`${'═'.repeat(80)}`);
        // console.log("data", executedNodeData)
        if (executedNodeData.length > 0 && executedNodeData[executedNodeData.length - 1].isTriggered) {
            // console.log(`\n🚀 ${'\x1b[1m\x1b[32m'}SUCCESS: All conditions matched!${'\x1b[0m'}`);
            // console.log(`📧 Sending notification...`);
            console.log({ workflow, executedNodeData, isEmailSummary: true, emailOutputFormat: outputFormat }, "data");
            const summary = await runNormalStep(
                "Output only the final result as a short, clear, plain-language statement. \
Do not explain the reasoning, do not show comparisons or workflow details, \
do not mention context, steps, or sources. \
Write it as a direct human-readable update or alert, like a news headline. \
Example: 'Bitcoin price hit $118,838.03, above $118,500.' \
Never include 'based on context', ",
                "",
                { workflow, executedNodeData, isEmailSummary: true, emailOutputFormat: outputFormat }
            );

            // console.log(summary);

            return {
                ...summary,
                citations: [...new Set(citations)],
                isTriggered: true,
                executedNodeData
            }
        } else {
            // console.log(`\n� ${'\x1b[1m\x1b[33m'}STANDBY: Conditions not met${'\x1b[0m'}`);
            // console.log(`⏰ Waiting for next trigger routine...`,);
            return {
                isTriggered: false,
                executedNodeData
            };
        }
    } catch (error) {
        debugLog("Workflow Fatal Error", error.message, 'error');
        throw new Error(error.message || "Failed to run conditional workflow");
    }
}
