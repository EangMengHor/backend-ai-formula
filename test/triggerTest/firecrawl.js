import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { GPT4_1, sonarPro } from "../../src/services/lang/llmModels.js";
import { perplexityLLm } from "../../src/services/lang/llms.js";
import { getUtcAndEasternTimestamps } from "../../src/libs/utils.js";

const llm = perplexityLLm(sonarPro)
const inputData = ""
const step = {
    stepGoal: "tsla stock",
    terminateWorkflowIfFalse: false
}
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

console.log(response)