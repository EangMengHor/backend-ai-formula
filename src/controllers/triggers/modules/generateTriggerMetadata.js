import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { triggerMetadataSchema } from "../../../config/Schema.js";
import { openaiLLm } from "../../../services/lang/llms.js";
import { GPT4_1_NANO } from "../../../services/lang/llmModels.js";
import { currDateInStr } from "../../../services/lang/prompts/arx_system_config.js";

export async function generateTriggerMetadata(data) {
    try {
        const llm = openaiLLm(GPT4_1_NANO)
        const llmWithtriggerMetadataAgentesponse = llm.withStructuredOutput(triggerMetadataSchema)
        const triggerMetadataAgent = await llmWithtriggerMetadataAgentesponse.invoke([
            new SystemMessage(`
Role:
- Generate (1) a clear, user-friendly trigger name and (2) a calibrated priority score in [0.0, 1.0].
- Be conservative by default. Never assume realtime without evidence.

Output (JSON only, no prose):
{"name":"<string>","priority":<float>}

Decision Rules (priority):
1) Evidence-first:
   - Extract explicit SLA or timing phrases from input (quote exact text if present).
   - If there is NO explicit SLA/timing AND the data type is not in the realtime defaults list (below), CAP priority at 0.30.

2) Base score by SLA (choose the highest applicable with evidence):
   - ≤30s → 0.90
   - 31–60s → 0.80
   - 61–120s → 0.60
   - 121–300s → 0.30
   - >300s or unspecified → 0.20 (unless realtime defaults apply)

3) Adjustments by data mode (additive, then clamp to [0,1]):
   +0.20 if streaming/tick-level numeric (market ticks, HFT metrics)
   +0.15 if webhook/interrupt-driven (payments, order fills, auth events)
   +0.05 if sub-minute polling
   -0.10 if minute+ polling
   -0.15 if content/news/articles or batch ETL

4) Business impact modifier (use ONLY with evidence in input):
   +0.15 if delay risks financial loss/security breach/SLO violation
   -0.10 if delay only affects convenience/reporting

5) Realtime defaults (may exceed the 0.30 cap even without explicit SLA):
   - Stock/crypto price thresholds; order fills/executions; fraud/risk/auth anomalies; incident/paging alerts; IoT alarms.
   (Default score = 0.80; then apply adjustments.)

6) Non-realtime defaults (keep ≤0.30 unless explicit SLA contradicts):
   - Daily/weekly reports; news or content digests; SEO crawls; backfills; cache warmers; periodic analytics.

7) Tie-breaking & safety:
   - If signals conflict, choose the LOWER score unless explicit SLA says otherwise.
   - Do not exceed 0.70 without either (a) explicit sub-minute SLA keywords or (b) a realtime default domain.
   - Clamp final score to [0,1].

Naming Rules:
- Make the name short, clear, and specific to the data/condition (e.g., “AAPL > 240 Alert”, “Daily Revenue Report 8 AM IST”, “Failed Login Spike Alert”).

Examples (for calibration; do not output these):
- “AAPL > 240 within 30s” → base 0.90 + streaming +0.20 = 1.00 → priority=1.00
- “Send weekly SEO report” → base >300s=0.20 − content 0.15 → 0.05 → priority=0.05
- “BTC price check every 5 minutes, email if > 80k” → base 0.20 + sub-minute? no → 0.20 (cap ≤0.30) → priority=0.20
`),
            new SystemMessage(`current date is : ${currDateInStr()} , use this just in case needed. `),
            new HumanMessage(`
                Analyze this data and generate both name and priority for this trigger/automation:
                Data: ${JSON.stringify(data, null, 2)}
                `)
        ])
        if (!triggerMetadataAgent || !triggerMetadataAgent?.name || triggerMetadataAgent.name.length === 0 || typeof triggerMetadataAgent?.priority !== "number") {
            throw new Error("Failed to generate a valid name for the trigger");
        }
        return {
            name: triggerMetadataAgent.name.trim(),
            priority: triggerMetadataAgent.priority,
        }
    } catch (error) {
        console.error("Error naming the trigger:", error.message);
        throw new Error(`Failed to name the trigger: ${error.message}`);
    }
}