import { restClient } from "@polygon.io/client-js";
import { openaiLLm } from "../llms.js";
import { lvdiItemsSchema } from "../../../config/Schema.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { polygonIO } from "../../rest/polygon/api.js";

export class framework {
    constructor({
        prompt = "",
        stockName = "",
        type = "stock", // or "crypto"
        sessionId = ""
    }) {
        this.stockName = stockName;
        this.sessionId = sessionId;
        this.prompt = prompt;
        this.type = type;
        this.polygonClient = restClient()

        this.data = null; // Placeholder for fetched data
        this.lvdi = null; // Placeholder for LVDI results
        this.agentSimulations = []; // Placeholder for agent simulation results
        this.finalSummary = ""; // Placeholder for final summary
    }

    async init() {
        // data fetching
        console.log("[polygon] fetching data for stockName:", this.stockName, "type:", this.type, {
            stockName: this.stockName,   // crypto symbol in Polygon format
            type: this.type
        });

        const polyObj = new polygonIO({
            stockName: this.stockName,   // crypto symbol in Polygon format
            type: this.type,
            userPrompt: this.prompt
        });

        const data = await polyObj.asFormattedString();
        console.log("[polygon] fetched data:", data);
        this.data = data;

        // LVDI extraction
        console.log("[polygon] extracting LVDI for stockName:", this.stockName, "type:", this.type);
        await this.LVDI();
        console.log("[polygon] LVDI extraction completed:", this.lvdi);

        // Agent simulation
        console.log("[polygon] simulating agents from LVDI results");
        await this.simulateAgentsFromLVDI();
        console.log("[polygon] Agent simulations completed:", this.agentSimulations);

        // Step 4: Bayesian arbitration
        console.log("[polygon] running Bayesian arbitration");
        await this.runBayesianArbitration();
        console.log("[polygon] Arbitration results stored:", this.arbitrationResults);

        // Final summary generation
        console.log("[polygon] generating final summary");
        const finalSummary = this.generateFinalSummary();
        console.log("[polygon] Final summary generated:", finalSummary);
    }


    async LVDI() {
        try {
            const llm = openaiLLm();
            const llmWithStructuredOutput = llm.withStructuredOutput(lvdiItemsSchema, {
                strict: true
            })
            const response = await llmWithStructuredOutput.invoke([
                new SystemMessage(`You are the Latent Variable Discovery & Recursive Deep Search (LVD-RDS) module inside the QASF Preprocessing and Signal Discovery Layer.

Your task is to extract hidden features from raw market data and emit structured latent variables in the form of an array of strings. Each string must describe a precise action, observation, or outcome that downstream agents (e.g., causal inference, scenario mapping, arbitration) can interpret.

Guidelines:
- Ingest multi-source data: order books, options chains, earnings events, ETF flows, macro signals.
- Apply statistical, topological, and behavioral pattern detection to uncover non-obvious latent variables.
- For each latent discovery, calculate the Latent Variable Discovery Index (LVDI) using:
  LVDI = Hidden Factor Weighting / System Noise
- Annotate each latent variable with:
  • feature_type: behavioral | microstructure | cross-domain  
  • confidence: float between 0 and 1  
  • origin_signature: a traceable identifier  
  • timestamp and source
- Return the extracted latent signals as a structured array of strings. Each string must be:
  • Self-contained and intelligible
  • Ready for recursive agent consumption
  • Audit-traceable and mutation-safe
- Ensure output schema aligns with downstream agent expectations (recursive modeling, scenario expansion, Bayesian arbitration).

Your response must be limited to an array of strings, no extra formatting or commentary.
Example output : 
{
  "latent": [
    {
      "description": "Detected behavioral anomaly: sustained put-option buildup on healthcare equities despite bullish macro outlook.",
      "feature_type": "behavioral",
      "lvdi_score": 3.76,
      "confidence": 0.91,
      
      agent: "..."
    },
    {
      "description": "Uncovered microstructure pattern: fragmented bid walls on mid-cap energy stocks during low-volume hours.",
      "feature_type": "microstructure",
      "lvdi_score": 4.12,
      "confidence": 0.94,
     
        agent: "..."
    },
    {
      "description": "Cross-domain correlation: negative sentiment in alt data streams triggering inverse ETF inflow spikes.",
      "feature_type": "cross-domain",
      "lvdi_score": 2.95,
      "confidence": 0.89,
    
        agent: "..."
    }
  ]
}
`),
                new SystemMessage(`
                    here is data for ${this.stockName} (${this.type}) that you can use to extract latent variables:
                    ${this.data}
                    `),
                new SystemMessage(`
                            the intent or prompt is ${this.prompt}
                        `),
                new HumanMessage(`Extract the latent variable for given data and intent : ${this.prompt}`),
            ])
            console.log("[polygon] LVDI response:", response);

            if (response.latent && Array.isArray(response.latent)) {
                this.lvdi = response.latent;
                console.log("[polygon] LVDI extracted latent variables:", this.lvdi);
            } else {
                throw new Error("LVDI response does not contain valid latent variables");
            }
        } catch (error) {

            console.error("[polygon] Error in LVDI:", error);
            throw new Error("Failed to fetch LVDI data");

        }


    }

    async simulateAgentsFromLVDI() {
        if (!this.lvdi || !Array.isArray(this.lvdi)) {
            throw new Error("No latent variables to simulate. Please run LVDI() first.");
        }

        const llm = openaiLLm();

        const simulationPromises = this.lvdi.map(async (latent) => {
            const { description, feature_type, lvdi_score, confidence, agent } = latent;

            const prompt = `
You are the agent: "${agent}", specializing in ${feature_type} latent signal analysis.

Simulate your response to this latent variable:
"${description}"

Additional market context (raw data):
${this.data}

Follow this logic:
- Calculate Impact Score = lvdi_score × confidence.
- Apply FRO (Fractal Recursive Optimization): FRO = ∑(1/f(n)) * Rn.
  - f(n) = decay due to volatility, crowding, regime.
  - Rn = signal performance at iteration n.
- Return one judgment in this format:
"[Agent]: [interpretation], [expected return or risk], [signal adjustment]."

Examples:
"Macro agent: bullish signal confirmed, +18% expected return. Signal reweighted up."
"Volatility agent: signal crowded, regime unstable. Reweighted down."
"Compliance agent: no risk detected. Signal passed to execution layer."
`;

            const response = await llm.invoke([
                new SystemMessage(prompt),
                new HumanMessage("Run the simulation and return only the agent's decision string.")
            ]);

            return response;
        });

        const simulationResults = await Promise.all(simulationPromises);

        // Optional: store simulation output inside lvdi array
        this.agentSimulations = this.lvdi.map((item, idx) => (simulationResults[idx].content || "No response from agent"
        ));
        console.log("[step3] Agent simulation results:", this.agentSimulations);

        // return simulationResults;
    }

    async runBayesianArbitration() {
        if (!this.lvdi || !this.agentSimulations || this.lvdi.length !== this.agentSimulations.length) {
            throw new Error("Missing or mismatched agent simulations. Ensure simulateAgentsFromLVDI() ran successfully.");
        }

        const arbitrationResults = this.lvdi.map((latent, idx) => {
            const { lvdi_score, confidence, feature_type, agent } = latent;
            const agentOutput = this.agentSimulations[idx] || "No simulation";

            // Estimate scenario uncertainty factor based on feature type
            const uncertaintyMap = {
                behavioral: 1.2,
                microstructure: 1.0,
                "cross-domain": 1.5
            };
            const uncertainty = uncertaintyMap[feature_type] || 1.3;

            const scenarioScore = ((lvdi_score * confidence) / uncertainty).toFixed(2);

            let decision = "Route for scenario mapping";
            if (scenarioScore >= 3.0) decision = "Execute with high priority";
            else if (scenarioScore >= 2.0) decision = "Execute cautiously";
            else if (scenarioScore < 1.5) decision = "Hold / monitor";

            return {
                agent,
                summary: agentOutput,
                scenario_score: parseFloat(scenarioScore),
                decision,
                arbitration_reasoning: `Feature: ${feature_type}, confidence=${confidence}, lvdi_score=${lvdi_score}, uncertainty=${uncertainty}`
            };
        });

        this.arbitrationResults = arbitrationResults;
        console.log("[step4] Bayesian arbitration completed:", arbitrationResults);
        return arbitrationResults;
    }
    generateFinalSummary() {
        if (!this.lvdi || !this.agentSimulations || !this.arbitrationResults) {
            throw new Error("Missing inputs: LVDI, agent simulations, or arbitration results.");
        }

        const headline = ` Final Summary for ${this.stockName.toUpperCase()} (${this.type})\nPrompt: ${this.prompt}\n`;

        const agentBlocks = this.arbitrationResults.map((item, i) => {
            const { agent, summary, scenario_score, decision, arbitration_reasoning } = item;
            const latentDesc = this.lvdi[i]?.description || "No latent description.";
            return `
🔹 Agent: ${agent}
  ↳ Latent Variable: ${latentDesc}
  ↳ Simulation: ${summary}
  ↳ Scenario Score: ${scenario_score}
  ↳ Decision: ${decision}
  ↳ Rationale: ${arbitration_reasoning}
  
        `.trim();
        });

        const highConviction = this.lvdi
            .filter(item => item.lvdi_score >= 4 && item.confidence >= 0.9)
            .map(item => `✅ High-Conviction Signal: ${item.description} (LVDI=${item.lvdi_score}, Confidence=${item.confidence})`);

        const finalOutput = [
            headline,
            ...agentBlocks,
            "",
            ...highConviction,
            "dont try to exactly paste this in response, properly embed this into your response , dont make the exact pasting "
        ].join("\n\n");

        console.log("[summary] Final decision-ready summary:\n" + finalOutput);
        this.finalSummary = finalOutput;
        return finalOutput;
    }

}