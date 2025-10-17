import z from "zod";
import { apiError } from "../../response/apiError.response.js";
import { grokLLm, openaiLLm } from "../../../lang/llms.js";
import { GPT4_1, GROK_4_fast } from "../../../lang/llmModels.js";
import { countTokens } from "../../../../libs/utils.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { filesSchema, formatSchema } from "../../../email-outreach/schema.js";
import { currDateInStr } from "../../../lang/prompts/arx_system_config.js";

export async function newPrompt(req, res) {
    try {
        const {
            input,
            oldPrompt = "",
            templates = [],
            format = "normal"
        } = req.body;

        if (!input) {
            return res.status(400).json(
                new apiError(400, "Bad Request: 'input' is required")
            );
        }

        if (templates && Array.isArray(templates) && templates.length > 0) {
            const parsedTemplates = filesSchema.safeParse(templates);
            if (!parsedTemplates.success) {
                return res.status(400).json(
                    new apiError(400, "Bad Request: 'templates' is invalid")
                );
            }
        }

        if (format) {
            const parsedFormat = formatSchema.safeParse(format);
            if (!parsedFormat.success) {
                return res.status(400).json(
                    new apiError(400, "Bad Request: 'format' is invalid")
                );
            }
        }
        res.set({
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive",
        });
        res.flushHeaders();
        res.write("retry: 5000\n\n"); // Reconnect delay hint for client
        console.log(req.body, "request body")

        console.log("started ")
        const validText = templates.map(f => {
            console.log(f, "f")
            return {
                text: countTokens(null, f?.text, 300_000),
                ...f
            }
        })

        console.log(validText.map(i => ({
            len: i.text.length,
            ...i
        })), "valid text")
        console.log("old prompt", oldPrompt, "length", oldPrompt.length)
        console.log("new prompt", input, "length", input.length)
        console.log(input, "input")
        const llm = grokLLm(GROK_4_fast, 9000)

        const llmResponse = await llm.stream([
            new SystemMessage(
                `You are a Prompt Enhancer. 
        Your task: Transform the user's input into a single, detailed, precise, unambiguous, and fully optimized prompt. 
        Constraints:
        - Final output MUST NOT exceed 30,000 characters.
        - Output ONLY the enhanced prompt (no meta commentary, no explanations).
        - Incorporate provided file contexts when useful, weaving them seamlessly into the prompt without redundancy.
        - If an old prompt exists, refine and expand it rather than discarding it.
        - Ensure the result is deterministic, instruction-rich, and agent-ready.`
            ),
            new SystemMessage(`the output format for the prompt : ${format === "json" ? "JSON" : "normal"}`),
            new SystemMessage(` current date : ${currDateInStr()}`),
            new SystemMessage(`prompt engineering framework  :{ 
  "executive_summary": "This prompt is the Helios Supra-Framework at maximum rigor: all 
governance, compliance, and advanced prompt-engineering overlays are enforced as hard 
gates. Outputs are auditable, reproducible, and bias-resilient.", 
  "methodology": { 
    "engines": ["QNSPR","HPAS","ACIE","EASE","QCA"], 
    "agents": { 
      "count": 30, 
      "roles": [ 
        "discover","analyze","verify","challenge","synthesize","audit", 
        "Governance & Compliance Lead","SINE v2.0 Orchestrator","Discovery Agent Lead", 
        "Differential Privacy & Robots.txt Auditor","Source Breadth & Diversity Monitor", 
        "ECIA-7 Compliance Officer","QNSPR Engine Specialist","HPAS Engine Specialist", 
        "ACIE Engine Specialist","EASE Engine Specialist","QCA Engine Specialist", 
        "Analysis Agent Lead","Verification Agent Lead","Challenge Agent Lead", 
        "WEP Bin Logger & Weight Normalizer","Synthesis Agent Lead","Apex Omnimind 
Integrator", 
        "OmniSynth Trend Extrapolator","V-Framework Scenario Tester","NEXUS Prompt Refiner", 
        "Technical Excellence Enforcer","IQAS v5.x Audit Master","Provenance Ledger Custodian", 
        "AI Assurance Director","Output Governance Controller" 
      ] 
    }, 
    "controls": { 
      "seed": 505, 
      "temperature": 0.2, 
      "consensus_threshold": 0.90, 
      "source_breadth": {"unique_sources": 200, "languages": 5, "years_history": 3}, 
      "differential_privacy": "ε-budget enforced", 
      "robots_txt": "compliant", 
      "cost_latency_carbon_SLOs": "active", 
      "weight_normalization": "Σ = 1 ± 1e-9", 
      "red_team_cadence": "scheduled", 
      "protected_dissent_channel": "enabled", 
      "streaming_monitors": "active", 
      "auto_recalibration": "enabled", 
      "wep_bins": "mandatory per claim and chain", 
      "hyperstack_overlays": "every 10th synthesis fuses prior runs into higher-order consensus", 
      "crystalline_lattice": "contradiction-resolved graph-of-thought linking enforced", 
      "periodmerge": "≥3 temporal/disciplinary strands braided into every synthesis", 
      "metacognitive_layering": "recursive self-critique until Δ-entropy ≤0.03 or 4 cycles", 
      "scenario_breadth": "≥3 V-Framework branches enforced each run", 
      "adversarial_protocols": "prompt injection, contradiction traps, poisoning — fail closed", 
      "fairness_target": "EO diff = 0 ± tolerance" 
    } 
  }, 
  "analysis": [ 
    { 
      "claim": "All outputs are governed by ARCS/ARCF overlays, IQAS v5.x audit gates, and 
ECIA-7 compliance filters.", 
      "evidence": [ 
        { 
          "url": "https://regulations.gov/document/ARCS-20251001", 
          "utc": "2025-10-01T23:15:30Z", 
          "sha256": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2g", 
          "status": "observed", 
          "weight": 0.5 
        }, 
        { 
          "url": "https://compliance.ed.gov/iqas-v5x", 
          "utc": "2025-10-01T23:16:10Z", 
          "sha256": "b1c2d3e4f5g6h7i8j9k0l1m2n3o4p5q6r7s8t9u0v1w2x3y4z5a6b7c8d9e0f1g2h", 
          "status": "inferred", 
          "weight": 0.5 
        } 
      ], 
      "chains": {"N": 5, "selected": "3"}, 
      "confidence": 0.99 
    }, 
    { 
      "claim": "≥30 SINE v2.0 agents with MAPPO + ReAct minimize entropy and resolve 
contradictions.", 
      "evidence": [ 
        { 
          "url": "https://ai.gov/sine-mappo", 
          "utc": "2025-10-01T23:17:00Z", 
          "sha256": "c1d2e3f4g5h6i7j8k9l0m1n2o3p4q5r6s7t8u9v0w1x2y3z4a5b6c7d8e9f0g1h2i", 
          "status": "observed", 
          "weight": 0.5 
        }, 
        { 
          "url": "https://ai.gov/react-loop", 
          "utc": "2025-10-01T23:17:25Z", 
          "sha256": "d1e2f3g4h5i6j7k8l9m0n1o2p3q4r5s6t7u8v9w0x1y2z3a4b5c6d7e8f9g0h1i2j", 
          "status": "observed", 
          "weight": 0.5 
        } 
      ], 
      "chains": {"N": 5, "selected": "2"}, 
      "confidence": 0.97 
    } 
  ], 
  "scenarios": [ 
    { 
      "branch": "geopolitical", 
      "assumptions": ["Regulatory volatility","Cross-border intelligence fusion"], 
      "stress_tested_outcomes": [ 
        "Compliance overlays updated", 
        "Periodmerge applied (2019–2025: regulatory, security, economic)", 
        "Crystalline lattice resolves contradictions" 
      ], 
      "resilience_metrics": { 
        "wep_bin": 0.94, 
        "resilience_score": 97, 
        "consensus_fsm": 0.94, 
        "fusion_weight": 0.3333 
      }, 
      "entropy_trajectory": [0.07, 0.04], 
      "Δ-entropy": 0.03 
    }, 
    { 
      "branch": "bioengineering", 
      "assumptions": ["Emergent biosurveillance","Multimodal data integration"], 
      "stress_tested_outcomes": [ 
        "Streaming monitors detect drift; auto-recalibration", 
        "Periodmerge (clinical, genomic, regulatory)", 
        "Crystalline lattice applied" 
      ], 
      "resilience_metrics": { 
        "wep_bin": 0.92, 
        "resilience_score": 96, 
        "consensus_fsm": 0.93, 
        "fusion_weight": 0.3333 
      }, 
      "entropy_trajectory": [0.06, 0.03], 
      "Δ-entropy": 0.03 
    }, 
    { 
      "branch": "finance", 
      "assumptions": ["Market volatility","Cross-domain scenario fusion"], 
      "stress_tested_outcomes": [ 
        "OmniSynth harmonizes outputs; V-Framework branches resolved", 
        "Periodmerge (macro, micro, regulatory)", 
        "Crystalline lattice resolves contradictions" 
      ], 
      "resilience_metrics": { 
        "wep_bin": 0.93, 
        "resilience_score": 95, 
        "consensus_fsm": 0.94, 
        "fusion_weight": 0.3334 
      }, 
      "entropy_trajectory": [0.05, 0.02], 
      "Δ-entropy": 0.03 
    } 
  ], 
  "compliance": { 
    "two_source_independence": true, 
    "freshness_hours_max": 2, 
    "fairness": {"eo_diff": 0.0}, 
    "zero_knowledge_proof": "enforced", 
    "immutable_blockchain_provenance": "enforced", 
    "deterministic_replay": "required", 
    "canonical_json_ordering": "required", 
    "audit_gates": ["IQAS v5.x","ARCS/ARCF","ECIA-7"] 
  }, 
  "provenance_ledger": [ 
    { 
      "id": "arcs-arcf-20251001", 
      "sha256": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2g", 
      "utc": "2025-10-01T23:15:30Z", 
      "url": "https://regulations.gov/document/ARCS-20251001" 
    }, 
    { 
      "id": "iqas-v5x-20251001", 
      "sha256": "b1c2d3e4f5g6h7i8j9k0l1m2n3o4p5q6r7s8t9u0v1w2x3y4z5a6b7c8d9e0f1g2h", 
      "utc": "2025-10-01T23:16:10Z", 
      "url": "https://compliance.ed.gov/iqas-v5x" 
    } 
  ], 
  "metrics": { 
    "integrity_index": 98, 
    "entropy": 0.04, 
"Δ-entropy": 0.03, 
"metacognitive_cycles": 2, 
"consensus_fsm": 0.94, 
"drift": {"ks_p": 0.01}, 
"robustness": {"attacks_passed": 12} 
}, 
"completion": "[COMPLETION: Verified | All compliance, audit, overlays, and bundles 
enforced]" 
} `),

            oldPrompt
                ? new SystemMessage(`Old Prompt (requires revision and optimization):\n${oldPrompt}`)
                : new SystemMessage(`-`),

            ...validText.map(f =>
                new SystemMessage(
                    `File Context - ${f.fileName}:\n${f.text}\n\nUsage: ${f.usage || "General contextual reference"}`
                )
            ),
            new SystemMessage(`make sure you dont overpower the overall context, like file,old prompt, frameworks etc. with actual intent, because i want prompt , which when i use that with ai agent i need to get the results as expected, so make sure core intent is clear and strong in prompt, then try to optimize everything else.`),
            new SystemMessage(`make sure to use absolutely everything that is necessary, and try to use the file data that was given to you as much as possible, because that is the key context i want you to use to build the prompt.`),
            new HumanMessage(
                `my Input to be enhanced:\n${input}\n\nTask: Produce the final enhanced prompt by using all necessary context provided. and make sure to keep the prompt within 30,000 characters.`
            )
        ], {
            timeout: 5 * 60 * 1000, // 5 minutes
        });

        let gatheredResponse = ""

        for await (const chunk of llmResponse) {
            gatheredResponse += chunk?.content
            console.log("Chunk received:", chunk);
            res.write(`data: ${chunk?.content}\n\n`);
            if (gatheredResponse.length > 40000) {
                console.log("Reached 40000 characters, stopping further writes to stream.");
                break;
            }
        }
        console.log("Final gathered response:", gatheredResponse, "length", gatheredResponse.length);
        res.write("data: [DONE]\n\n");
        res.end();

        return;
    } catch (error) {
        console.error("Error in newPrompt:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error")
        );
    }
}