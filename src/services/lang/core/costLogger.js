import { encoding_for_model } from "tiktoken";
import { getRedisData, setRedisData } from "../../../db/connections/redis.js";
import fs from "fs/promises";
// Token counting utility
const gpt41Enc = encoding_for_model("gpt-4o"); // Using gpt-4o as proxy for GPT-4.1
const grokEnc = encoding_for_model("gpt-4o"); // Assuming similar tokenization

function countTokens(text, model = "gpt-4o") {
    if (!text || typeof text !== 'string') return 0;
    const enc = model.includes("grok") ? grokEnc : gpt41Enc;
    return enc.encode(text).length;
}

export { countTokens };

// Cost logging utility
export async function logCost(conversationId, step, model, inputText = "", outputText = "", cachedTokens = 0, otherCosts = {}) {
    const inputTokens = countTokens(inputText, model);
    const outputTokens = countTokens(outputText, model);
    const costEntry = {
        step,
        model,
        inputTokens,
        outputTokens,
        cachedTokens,
        inputText: typeof inputText === 'string' ? inputText.substring(0, 500) : inputText, // Store truncated text for debugging
        outputText: typeof outputText === 'string' ? outputText.substring(0, 500) : outputText,
        ...otherCosts,
        timestamp: Date.now()
    };
    const currentCosts = await getRedisData(`cost:${conversationId}`) || [];
    currentCosts.push(costEntry);
    await setRedisData({
        key: `cost:${conversationId}`,
        value: currentCosts,
        expiryInSeconds: 60 * 60 * 2 // 2 hours
    });
}

// Cost calculation functions
export function calculateGPT41Cost(inputTokens, outputTokens, cachedTokens = 0) {
    const inputCost = (inputTokens / 1_000_000) * 2.00;
    const outputCost = (outputTokens / 1_000_000) * 8.00;
    const cachedCost = (cachedTokens / 1_000_000) * 0.50;
    return inputCost + outputCost + cachedCost;
}

export function calculateGrok4FastCost(inputTokens, outputTokens, cachedTokens = 0, liveSearchSources = 0) {
    const inputCost = (inputTokens / 1_000_000) * 0.20;
    const outputCost = (outputTokens / 1_000_000) * 0.50;
    const cachedCost = (cachedTokens / 1_000_000) * 0.05;
    return inputCost + outputCost + cachedCost;
}

export function calculateTavilyCost(creditPrice = 0.008, searchType = 'basic', successUrls = 0, pages = 0) {
    let cost = 0;
    if (searchType === 'basic') {
        cost += 1 * creditPrice;
    } else if (searchType === 'advanced') {
        cost += 2 * creditPrice;
    }
    // Assuming extract for successUrls
    if (searchType === 'basic') {
        cost += Math.ceil(successUrls / 5) * creditPrice;
    } else {
        cost += Math.ceil(successUrls / 5) * 2 * creditPrice;
    }
    // Assuming map for pages
    if (searchType === 'basic') {
        cost += Math.ceil(pages / 10) * creditPrice;
    } else {
        cost += Math.ceil(pages / 10) * 2 * creditPrice;
    }
    return cost;
}

export function calculatePineconeCost(readUnits = 0, writeUnits = 0, gbMonths = 0, importedGb = 0, backupGbMonths = 0, restoredGb = 0) {
    const readCost = (readUnits / 1_000_000) * 16.00;
    const writeCost = (writeUnits / 1_000_000) * 4.00;
    const storageCost = gbMonths * 0.33;
    const importCost = importedGb * 1.00;
    const backupCost = backupGbMonths * 0.10;
    const restoreCost = restoredGb * 0.15;
    return readCost + writeCost + storageCost + importCost + backupCost + restoreCost;
}

// Summarize costs for a conversation
export async function summarizeCosts(conversationId) {
    console.log(`Attempting to summarize costs for conversation: ${conversationId}`);
    const costEntries = await getRedisData(`cost:${conversationId}`) || [];
    console.log(`Retrieved ${costEntries.length} cost entries from Redis`);
    if (costEntries.length > 0) {
        console.log(`Sample entry:`, costEntries[0]);
    }
    if (!costEntries || costEntries.length === 0) {
        console.log(`No cost data found for conversation ${conversationId}`);
        return;
    }

    // Group costs by model
    const totals = {
        "GPT-4.1": { inputTokens: 0, outputTokens: 0, cachedTokens: 0, cost: 0 },
        "Grok-4-Fast": { inputTokens: 0, outputTokens: 0, cachedTokens: 0, cost: 0 },
        "Tavily": { credits: 0, cost: 0 },
        "Pinecone": { readUnits: 0, writeUnits: 0, cost: 0 },
        totalCost: 0
    };

    // Group costs by module/step
    const modules = {
        "Input Guardrail": { inputTokens: 0, outputTokens: 0, cachedTokens: 0, cost: 0, count: 0 },
        "Intent Detection": { inputTokens: 0, outputTokens: 0, cachedTokens: 0, cost: 0, count: 0 },
        "Agent Roster Creation": { inputTokens: 0, outputTokens: 0, cachedTokens: 0, cost: 0, count: 0 },
        "Interaction Plan Design": { inputTokens: 0, outputTokens: 0, cachedTokens: 0, cost: 0, count: 0 },
        "Agent Executions": {
            total: { inputTokens: 0, outputTokens: 0, cachedTokens: 0, cost: 0, count: 0 },
            avg: { inputTokens: 0, outputTokens: 0, cachedTokens: 0, cost: 0 },
            agents: {} // { agentName: { inputTokens, outputTokens, cachedTokens, cost } }
        },
        "Final Agent Invoke": { inputTokens: 0, outputTokens: 0, cachedTokens: 0, cost: 0, count: 0 },
        "Search Tools": { Tavily: { cost: 0, credits: 0, count: 0 }, Pinecone: { readUnits: 0, writeUnits: 0, cost: 0, count: 0 } },
        "RAG Tools": { Grok: { inputTokens: 0, outputTokens: 0, cachedTokens: 0, cost: 0, count: 0 } }
    };

    for (const entry of costEntries) {
        const { step, model, inputTokens = 0, outputTokens = 0, cachedTokens = 0, ...other } = entry;
        let cost = 0;
        if (model === "GPT-4.1") {
            cost = calculateGPT41Cost(inputTokens, outputTokens, cachedTokens);
            totals["GPT-4.1"].inputTokens += inputTokens;
            totals["GPT-4.1"].outputTokens += outputTokens;
            totals["GPT-4.1"].cachedTokens += cachedTokens;
            totals["GPT-4.1"].cost += cost;
        } else if (model === "Grok-4-Fast") {
            cost = calculateGrok4FastCost(inputTokens, outputTokens, cachedTokens);
            totals["Grok-4-Fast"].inputTokens += inputTokens;
            totals["Grok-4-Fast"].outputTokens += outputTokens;
            totals["Grok-4-Fast"].cachedTokens += cachedTokens;
            totals["Grok-4-Fast"].cost += cost;
        } else if (model === "Tavily") {
            cost = other.cost || 0;
            totals["Tavily"].credits += other.credits || 0;
            totals["Tavily"].cost += cost;
        } else if (model === "Pinecone") {
            cost = other.cost || 0;
            totals["Pinecone"].readUnits += other.readUnits || 0;
            totals["Pinecone"].writeUnits += other.writeUnits || 0;
            totals["Pinecone"].cost += cost;
        }

        if (step === "Step 1 - Input Guardrail") {
            modules["Input Guardrail"].inputTokens += inputTokens;
            modules["Input Guardrail"].outputTokens += outputTokens;
            modules["Input Guardrail"].cachedTokens += cachedTokens;
            modules["Input Guardrail"].cost += cost;
            modules["Input Guardrail"].count += 1;
        } else if (step === "Step 4 - Intent Detection") {
            modules["Intent Detection"].inputTokens += inputTokens;
            modules["Intent Detection"].outputTokens += outputTokens;
            modules["Intent Detection"].cachedTokens += cachedTokens;
            modules["Intent Detection"].cost += cost;
            modules["Intent Detection"].count += 1;
        } else if (step === "Step 7 - Agent Roster Creation") {
            modules["Agent Roster Creation"].inputTokens += inputTokens;
            modules["Agent Roster Creation"].outputTokens += outputTokens;
            modules["Agent Roster Creation"].cachedTokens += cachedTokens;
            modules["Agent Roster Creation"].cost += cost;
            modules["Agent Roster Creation"].count += 1;
        } else if (step === "Step 8 - Interaction Plan Design") {
            modules["Interaction Plan Design"].inputTokens += inputTokens;
            modules["Interaction Plan Design"].outputTokens += outputTokens;
            modules["Interaction Plan Design"].cachedTokens += cachedTokens;
            modules["Interaction Plan Design"].cost += cost;
            modules["Interaction Plan Design"].count += 1;
        } else if (step.startsWith("Step 9 - Agent Execution")) {
            const agentName = step.replace("Step 9 - Agent Execution (", "").replace(")", "");
            modules["Agent Executions"].total.inputTokens += inputTokens;
            modules["Agent Executions"].total.outputTokens += outputTokens;
            modules["Agent Executions"].total.cachedTokens += cachedTokens;
            modules["Agent Executions"].total.cost += cost;
            modules["Agent Executions"].total.count += 1;
            if (!modules["Agent Executions"].agents[agentName]) {
                modules["Agent Executions"].agents[agentName] = { inputTokens: 0, outputTokens: 0, cachedTokens: 0, cost: 0, count: 0 };
            }
            modules["Agent Executions"].agents[agentName].inputTokens += inputTokens;
            modules["Agent Executions"].agents[agentName].outputTokens += outputTokens;
            modules["Agent Executions"].agents[agentName].cachedTokens += cachedTokens;
            modules["Agent Executions"].agents[agentName].cost += cost;
            modules["Agent Executions"].agents[agentName].count += 1;
        } else if (step === "Step 10 - Final Agent Invoke") {
            modules["Final Agent Invoke"].inputTokens += inputTokens;
            modules["Final Agent Invoke"].outputTokens += outputTokens;
            modules["Final Agent Invoke"].cachedTokens += cachedTokens;
            modules["Final Agent Invoke"].cost += cost;
            modules["Final Agent Invoke"].count += 1;
        } else if (step === "Tavily Search") {
            modules["Search Tools"].Tavily.cost += cost;
            modules["Search Tools"].Tavily.credits += other.credits || 0;
            modules["Search Tools"].Tavily.count += 1;
        } else if (step === "Vector Store Search - Pinecone") {
            modules["Search Tools"].Pinecone.readUnits += other.readUnits || 0;
            modules["Search Tools"].Pinecone.writeUnits += other.writeUnits || 0;
            modules["Search Tools"].Pinecone.cost += cost;
            modules["Search Tools"].Pinecone.count += 1;
        } else if (step.startsWith("Vector Store Search - Grok") || step.startsWith("Agentic RAG")) {
            modules["RAG Tools"].Grok.inputTokens += inputTokens;
            modules["RAG Tools"].Grok.outputTokens += outputTokens;
            modules["RAG Tools"].Grok.cachedTokens += cachedTokens;
            modules["RAG Tools"].Grok.cost += cost;
            modules["RAG Tools"].Grok.count += 1;
        }
    }

    // Calculate total cost for totals
    totals.totalCost = totals["GPT-4.1"].cost + totals["Grok-4-Fast"].cost + totals["Tavily"].cost + totals["Pinecone"].cost;

    // Calculate averages for agents
    if (modules["Agent Executions"].total.count > 0) {
        modules["Agent Executions"].avg.inputTokens = modules["Agent Executions"].total.inputTokens / modules["Agent Executions"].total.count;
        modules["Agent Executions"].avg.outputTokens = modules["Agent Executions"].total.outputTokens / modules["Agent Executions"].total.count;
        modules["Agent Executions"].avg.cachedTokens = modules["Agent Executions"].total.cachedTokens / modules["Agent Executions"].total.count;
        modules["Agent Executions"].avg.cost = modules["Agent Executions"].total.cost / modules["Agent Executions"].total.count;
    }

    // Calculate total cost
    let totalCost = 0;
    for (const mod of Object.values(modules)) {
        if (mod.cost !== undefined) {
            totalCost += mod.cost;
        } else if (mod.total && mod.total.cost !== undefined) {
            totalCost += mod.total.cost;
        } else if (mod.Tavily) {
            totalCost += mod.Tavily.cost;
        } else if (mod.Pinecone) {
            totalCost += mod.Pinecone.cost;
        } else if (mod.Grok) {
            totalCost += mod.Grok.cost;
        }
    }

    // Detailed console log
    console.log(`=== Cost Breakdown for Conversation ${conversationId} ===`);
    console.log(`GPT-4.1: Input ${totals["GPT-4.1"].inputTokens} tokens, Output ${totals["GPT-4.1"].outputTokens} tokens, Cached ${totals["GPT-4.1"].cachedTokens} tokens - Cost: $${totals["GPT-4.1"].cost.toFixed(6)}`);
    console.log(`Grok-4-Fast: Input ${totals["Grok-4-Fast"].inputTokens} tokens, Output ${totals["Grok-4-Fast"].outputTokens} tokens, Cached ${totals["Grok-4-Fast"].cachedTokens} tokens - Cost: $${totals["Grok-4-Fast"].cost.toFixed(6)}`);
    console.log(`Tavily: ${totals["Tavily"].credits} credits - Cost: $${totals["Tavily"].cost.toFixed(6)}`);
    console.log(`Pinecone: ${totals["Pinecone"].readUnits} RUs - Cost: $${totals["Pinecone"].cost.toFixed(6)}`);
    console.log(`Total Cost: $${totals.totalCost.toFixed(6)}`);
    console.log(`=====================================`);

    console.log(`=== Detailed Module Breakdown ===`);
    console.log(`1. Input Guardrail (GPT-4.1): ${modules["Input Guardrail"].count} calls, Input ${modules["Input Guardrail"].inputTokens} tokens, Output ${modules["Input Guardrail"].outputTokens} tokens, Cached ${modules["Input Guardrail"].cachedTokens} tokens - Cost: $${modules["Input Guardrail"].cost.toFixed(6)}`);
    console.log(`2. Intent Detection (GPT-4.1): ${modules["Intent Detection"].count} calls, Input ${modules["Intent Detection"].inputTokens} tokens, Output ${modules["Intent Detection"].outputTokens} tokens, Cached ${modules["Intent Detection"].cachedTokens} tokens - Cost: $${modules["Intent Detection"].cost.toFixed(6)}`);
    console.log(`3. Agent Roster Creation (GPT-4.1): ${modules["Agent Roster Creation"].count} calls, Input ${modules["Agent Roster Creation"].inputTokens} tokens, Output ${modules["Agent Roster Creation"].outputTokens} tokens, Cached ${modules["Agent Roster Creation"].cachedTokens} tokens - Cost: $${modules["Agent Roster Creation"].cost.toFixed(6)}`);
    console.log(`4. Interaction Plan Design (GPT-4.1): ${modules["Interaction Plan Design"].count} calls, Input ${modules["Interaction Plan Design"].inputTokens} tokens, Output ${modules["Interaction Plan Design"].outputTokens} tokens, Cached ${modules["Interaction Plan Design"].cachedTokens} tokens - Cost: $${modules["Interaction Plan Design"].cost.toFixed(6)}`);
    console.log(`5. Agent Executions (GPT-4.1):`);
    console.log(`   - Total: ${modules["Agent Executions"].total.count} agents, Input ${modules["Agent Executions"].total.inputTokens} tokens, Output ${modules["Agent Executions"].total.outputTokens} tokens, Cached ${modules["Agent Executions"].total.cachedTokens} tokens - Cost: $${modules["Agent Executions"].total.cost.toFixed(6)}`);
    console.log(`   - Average per Agent: Input ${modules["Agent Executions"].avg.inputTokens.toFixed(0)} tokens, Output ${modules["Agent Executions"].avg.outputTokens.toFixed(0)} tokens, Cached ${modules["Agent Executions"].avg.cachedTokens.toFixed(0)} tokens - Cost: $${modules["Agent Executions"].avg.cost.toFixed(6)}`);
    for (const [agentName, data] of Object.entries(modules["Agent Executions"].agents)) {
        console.log(`     - Agent "${agentName}": Input ${data.inputTokens} tokens, Output ${data.outputTokens} tokens, Cached ${data.cachedTokens} tokens - Cost: $${data.cost.toFixed(6)}`);
    }
    console.log(`6. Final Agent Invoke (GPT-4.1): ${modules["Final Agent Invoke"].count} calls, Input ${modules["Final Agent Invoke"].inputTokens} tokens, Output ${modules["Final Agent Invoke"].outputTokens} tokens, Cached ${modules["Final Agent Invoke"].cachedTokens} tokens - Cost: $${modules["Final Agent Invoke"].cost.toFixed(6)}`);
    console.log(`7. Search Tools:`);
    console.log(`   - Tavily: ${modules["Search Tools"].Tavily.count} calls, ${modules["Search Tools"].Tavily.credits} credits - Cost: $${modules["Search Tools"].Tavily.cost.toFixed(6)}`);
    console.log(`   - Pinecone: ${modules["Search Tools"].Pinecone.count} calls, ${modules["Search Tools"].Pinecone.readUnits} RUs - Cost: $${modules["Search Tools"].Pinecone.cost.toFixed(6)}`);
    console.log(`8. RAG Tools:`);
    console.log(`   - Grok (agenticRAG): ${modules["RAG Tools"].Grok.count} calls, Input ${modules["RAG Tools"].Grok.inputTokens} tokens, Output ${modules["RAG Tools"].Grok.outputTokens} tokens, Cached ${modules["RAG Tools"].Grok.cachedTokens} tokens - Cost: $${modules["RAG Tools"].Grok.cost.toFixed(6)}`);
    console.log(`=====================================`);



    // // Write to file
    // await fs.writeFile(`cost_summary_${conversationId}.txt`,
    //     `=== Cost Breakdown for Conversation ${conversationId} ===\n` +
    //     `GPT-4.1: Input ${totals["GPT-4.1"].inputTokens} tokens, Output ${totals["GPT-4.1"].outputTokens} tokens, Cached ${totals["GPT-4.1"].cachedTokens} tokens - Cost: $${totals["GPT-4.1"].cost.toFixed(6)}\n` +
    //     `Grok-4-Fast: Input ${totals["Grok-4-Fast"].inputTokens} tokens, Output ${totals["Grok-4-Fast"].outputTokens} tokens, Cached ${totals["Grok-4-Fast"].cachedTokens} tokens - Cost: $${totals["Grok-4-Fast"].cost.toFixed(6)}\n` +
    //     `Tavily: ${totals["Tavily"].credits} credits - Cost: $${totals["Tavily"].cost.toFixed(6)}\n` +
    //     `Pinecone: ${totals["Pinecone"].readUnits} RUs - Cost: $${totals["Pinecone"].cost.toFixed(6)}\n` +
    //     `Total Cost: $${totals.totalCost.toFixed(6)}\n` +
    //     `=====================================\n` +
    //     `=== Detailed Module Breakdown ===\n` +
    //     `1. Input Guardrail (GPT-4.1): ${modules["Input Guardrail"].count} calls, Input ${modules["Input Guardrail"].inputTokens} tokens, Output ${modules["Input Guardrail"].outputTokens} tokens, Cached ${modules["Input Guardrail"].cachedTokens} tokens - Cost: $${modules["Input Guardrail"].cost.toFixed(6)}\n` +
    //     `2. Intent Detection (GPT-4.1): ${modules["Intent Detection"].count} calls, Input ${modules["Intent Detection"].inputTokens} tokens, Output ${modules["Intent Detection"].outputTokens} tokens, Cached ${modules["Intent Detection"].cachedTokens} tokens - Cost: $${modules["Intent Detection"].cost.toFixed(6)}\n` +
    //     `3. Agent Roster Creation (GPT-4.1): ${modules["Agent Roster Creation"].count} calls, Input ${modules["Agent Roster Creation"].inputTokens} tokens, Output ${modules["Agent Roster Creation"].outputTokens} tokens, Cached ${modules["Agent Roster Creation"].cachedTokens} tokens - Cost: $${modules["Agent Roster Creation"].cost.toFixed(6)}\n` +
    //     `4. Interaction Plan Design (GPT-4.1): ${modules["Interaction Plan Design"].count} calls, Input ${modules["Interaction Plan Design"].inputTokens} tokens, Output ${modules["Interaction Plan Design"].outputTokens} tokens, Cached ${modules["Interaction Plan Design"].cachedTokens} tokens - Cost: $${modules["Interaction Plan Design"].cost.toFixed(6)}\n` +
    //     `5. Agent Executions (GPT-4.1):\n` +
    //     `   - Total: ${modules["Agent Executions"].total.count} agents, Input ${modules["Agent Executions"].total.inputTokens} tokens, Output ${modules["Agent Executions"].total.outputTokens} tokens, Cached ${modules["Agent Executions"].total.cachedTokens} tokens - Cost: $${modules["Agent Executions"].total.cost.toFixed(6)}\n` +
    //     `   - Average per Agent: Input ${modules["Agent Executions"].avg.inputTokens.toFixed(0)} tokens, Output ${modules["Agent Executions"].avg.outputTokens.toFixed(0)} tokens, Cached ${modules["Agent Executions"].avg.cachedTokens.toFixed(0)} tokens - Cost: $${modules["Agent Executions"].avg.cost.toFixed(6)}\n` +
    //     Object.entries(modules["Agent Executions"].agents).map(([agentName, data]) => `     - Agent "${agentName}": Input ${data.inputTokens} tokens, Output ${data.outputTokens} tokens, Cached ${data.cachedTokens} tokens - Cost: $${data.cost.toFixed(6)}\n`).join('') +
    //     `6. Final Agent Invoke (GPT-4.1): ${modules["Final Agent Invoke"].count} calls, Input ${modules["Final Agent Invoke"].inputTokens} tokens, Output ${modules["Final Agent Invoke"].outputTokens} tokens, Cached ${modules["Final Agent Invoke"].cachedTokens} tokens - Cost: $${modules["Final Agent Invoke"].cost.toFixed(6)}\n` +
    //     `7. Search Tools:\n` +
    //     `   - Tavily: ${modules["Search Tools"].Tavily.count} calls, ${modules["Search Tools"].Tavily.credits} credits - Cost: $${modules["Search Tools"].Tavily.cost.toFixed(6)}\n` +
    //     `   - Pinecone: ${modules["Search Tools"].Pinecone.count} calls, ${modules["Search Tools"].Pinecone.readUnits} RUs - Cost: $${modules["Search Tools"].Pinecone.cost.toFixed(6)}\n` +
    //     `8. RAG Tools:\n` +
    //     `   - Grok (agenticRAG): ${modules["RAG Tools"].Grok.count} calls, Input ${modules["RAG Tools"].Grok.inputTokens} tokens, Output ${modules["RAG Tools"].Grok.outputTokens} tokens, Cached ${modules["RAG Tools"].Grok.cachedTokens} tokens - Cost: $${modules["RAG Tools"].Grok.cost.toFixed(6)}\n` +
    //     `=====================================\n`
    // );

    return modules;
}

// // Vanilla testing
// if (import.meta.url.endsWith('costLogger.js')) {
//     console.log("=== Cost Logger Testing ===");

//     // Test token counting
//     const testText = "Hello world, this is a test message for token counting.";
//     const tokens = countTokens(testText);
//     console.log(`Test text tokens: ${tokens}`);

//     // Test cost calculations
//     const gptCost = calculateGPT41Cost(1000, 500, 200);
//     console.log(`GPT-4.1 cost for 1000 input, 500 output, 200 cached: $${gptCost.toFixed(6)}`);

//     const grokCost = calculateGrok4FastCost(800, 300, 100, 5);
//     console.log(`Grok-4-Fast cost for 800 input, 300 output, 100 cached, 5 sources: $${grokCost.toFixed(6)}`);

//     const tavilyCost = calculateTavilyCost(0.008, 'basic', 10, 5);
//     console.log(`Tavily cost for basic search with 10 urls, 5 pages: $${tavilyCost.toFixed(6)}`);

//     const pineconeCost = calculatePineconeCost(50000, 10000, 0.5, 0.1, 0.2, 0.05);
//     console.log(`Pinecone cost for 50k RU, 10k WU, 0.5 GB-month, etc.: $${pineconeCost.toFixed(6)}`);

//     console.log("=== Testing Complete ===");
// }
