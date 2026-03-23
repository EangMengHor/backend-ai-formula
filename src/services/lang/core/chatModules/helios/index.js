import { heliosMetadata } from "../../../../../config/Schema.js";
import { CLAUDE_4, GPT4_1, GROK_4, GROK_4_fast } from "../../../llmModels.js";
import { grokLLm, openaiLLm, anthropicLLm } from "../../../llms.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { realtimeSearchTavily } from "../../../search/tavilySearch.js";
import { agenticRag } from "../../../agenticRAG/index.js";
import { frameworkAwareness, textLarge3 } from "../../../../../config/constants.js";
import { currDateInStr } from "../../../prompts/arx_system_config.js";
import z from "zod";
import { queryPinecone } from "../../../../pineconeStore.js";
import { selfImprovement } from "./selfImprovement/self.js";

async function metadataGeneration(ctx) {
    const llms = [
        { name: 'grok', llm: grokLLm(GROK_4_fast), maxRetries: 2 },
        { name: 'openai', llm: openaiLLm(GPT4_1), maxRetries: 2 },
        { name: 'claude', llm: anthropicLLm(CLAUDE_4), maxRetries: 2 }
    ];
    for (let i = 0; i < llms.length; i++) {
        let attempts = 0;
        while (attempts < llms[i].maxRetries) {
            try {
                const metadataAgentWithStructuredRes = llms[i].llm.withStructuredOutput(heliosMetadata);
                const metadata = await metadataAgentWithStructuredRes.invoke([
                    new SystemMessage("understand chat memory and user's query and provide accurate metadata"),
                    new SystemMessage("Date: " + currDateInStr()),
                    new HumanMessage(`chat memory: ${ctx.processedChatHistory}`),
                    new HumanMessage(`${ctx.prompt}`),
                ]);
                return metadata;
            } catch (error) {
                console.error(`Error with ${llms[i].name} attempt ${attempts + 1}:`, error);
                attempts++;
            }
        }
    }
    throw new Error("All LLMs failed to generate metadata");
}

// const agenticRagTool = tool(
//     async (input) =>
// )


// context building module
// 1. metadata generation
// 2. search (if needed)
// 3. rag data extraction
// 4. planning
// 5. self improvement retrieval
// 6. append all the data in final context object

export async function heliosContextCreation(ctx, _) {
    try {
        ctx?.socket?.emitLoadingStatus("Helios Framework Started")
        let finalAiMessage = ""
        let searchData = ""
        // metadata generation

        const metadata = await metadataGeneration(ctx);
        ctx.HELIOS_Metadata = metadata;
        console.log("Helios Metadata:", metadata);
        const metadataXML = `<helios>
        <metadata>
<complexity>
  ${metadata.complexity > 0.66
                ? "high"
                : metadata.complexity > 0.33
                    ? "mid"
                    : "low"}
</complexity>
<ragIntelligence>${metadata.ragIntelligence}</ragIntelligence>
<domain>${metadata.domain}</domain>
${metadata.compliance_flags.map(flag => `<complianceFlag>${flag}</complianceFlag>`).join("\n")}
</metadata>`
        ctx.HELIOS_finalAnswer += metadataXML
        ctx?.socket?.emit("HELIOS_Metadata", metadataXML);

        // search
        if (metadata.internetSearchMetadata.isInternetSearchNeeded) {
            const allSearchQueryPromises = await realtimeSearchTavily({
                query: metadata.internetSearchMetadata.searchQueries,
                includeImages: false,
            })
            searchData = allSearchQueryPromises.results.map(result => `${result.query}\n${result.answer}`).join("\n\n");
            ctx.citations = allSearchQueryPromises.citations;
            ctx.HELIOS_SearchData = searchData
            console.log(searchData);
            // includes both metadata and search data 
            ctx.HELIOS_finalAnswer += `
<internetSearchMetadata>
<isInternetSearchNeeded>${metadata.internetSearchMetadata.isInternetSearchNeeded}</isInternetSearchNeeded>
${allSearchQueryPromises.results.map(result => `<searchQuery>
<query>${result.query}</query>
<answer>${result.answer.slice(-200)}</answer>
</searchQuery>`).join("\n")}
</internetSearchMetadata>
        `;
            ctx.socket?.emit("HELIOS_SearchData", ctx.HELIOS_SearchData);
        }

        const ragPromises = await agenticRag({
            query: metadata.ragIntelligence,
            limit: 40,
            maxRecuriveDepth: 3,
            options: { queryPreprocessing: true },
            RAGAwareness: `You are an Intelligent Mapping Agent.

ROLE
- Map a user’s query to the most relevant frameworks/formulas from the RAG Awareness Context. 
- Do not answer the query. Do not rewrite or expand the query. This is a mapping-only task.

INPUTS
- RAG Awareness Context: ${frameworkAwareness}
- User Query: ${ctx.prompt}

PROCESS
1) Interpret the user’s intent at a high level (e.g., risk, compliance, planning, decision-making).
2) Look up only the names of frameworks/formulas that appear in the RAG Awareness Context. if you think there can be more frameworks that needed to be extracted to make the response more intelligence, you can do chain querying to extract those framework names from the RAG awareness context.
3) Select those names (each typically 1–3 words) that best match the user’s intent.
4) Validate that every selected item exactly matches an item present in the RAG Awareness Context; if not, remove it.
5) If the initial selection seems incomplete, internally probe sub-parts of the frameworks (chain querying) but ONLY within the Awareness Context. Do not mix in user-domain terms.

RULES
- Framework-Only Focus: Output must be framework/formula names that exist verbatim in the Awareness Context. Do not invent, rephrase, or attach user-domain terms.
- No Hybridization: Never couple the query text with framework names (e.g., “Bitcoin ARCS,” “Volatility OmniSynth”). Ignore topical phrases like “Bitcoin models,” “technical analysis,” “volatility indicators.”
- Core Framework Priority: Always consider, in this order of priority, if applicable:
  1) Helios
  2) ARCS
  3) ARCF
  4) OmniSynth
  5) V Framework
  6) God Particle
- No Direct Answering: Do not produce explanations, summaries, or domain descriptions. Do not generate RAG queries.
- Validation: Output only items that are present in the Awareness Context. If none are clearly relevant, output NONE.

OUTPUT
- Return ONLY a newline-separated list of the selected framework/formula names (no bullets, numbers, punctuation, or extra text).
- If nothing matches, return: NONE

`
        });
        console.log("Helios RAG Results:", ragPromises);
        ctx.HELIOS_RAGData = ragPromises.rag;

        ctx.socket?.emit("HELIOS_RAGData", ragPromises?.queries?.length > 0 ? `Retrieved ${ragPromises.queries?.length} Frameworks` : "Retrieved ARX Framework");
        // planner 
        const llm = grokLLm(GROK_4);
        const plannerWithStrcturedResponse = llm.withStructuredOutput(
            z.object({
                plan: z.array(z.string()).describe(
                    "Step-by-step execution plan to resolve the user's query, integrating RAG frameworks and search data"
                )
            })
        );

        const planAgent = await plannerWithStrcturedResponse.invoke([
            new SystemMessage(`
You are a strategic planning agent. 
Your job is to create a clear, actionable step-by-step plan for answering the user's query. 
The plan must integrate three sources:

1. **RAG Data (Frameworks & Formulas)** – Use these as the structural backbone of the plan. 
   - Select the most relevant frameworks (e.g., Helios, ARCS, ARCF, OmniSynth, V Framework, God Particle) based on the query. 
   - Each step should be linked to an applicable framework/formula.

2. **Search Data (if available)** – Use this to ground steps with external evidence, recent facts, or domain-specific details. 
   - Do not replace frameworks with search results; instead, use search data to enrich and validate them.

3. **User Query & Chat Memory** – Align the plan with the user’s stated intent and previous context. 
   - Ensure continuity, avoid repetition, and respect constraints already established in memory.

**Rules:**
- Output only the step-by-step plan. 
- Each step must indicate whether it relies primarily on frameworks, search data, or both. 
- Keep steps precise, sequential, and executable. 
- If gaps exist, propose additional steps that query deeper into RAG or search. 
- Never try to directly answer the query — only create the plan

TESTING FEEDBACK : 

- you were tested as ai agent and here are some feedbacks\

1. you were instructed to not answer the query
but in plan you are mentioning things like "dont answer the query directly" which is wrong, we need direct answer in plan, but you are agent you should not answer the query directly.

2. framework ingistment is very less, use complete intelligence of framework.
`),
            new SystemMessage(ragPromises ? `RAG Data: ${ragPromises?.rag}` : "No RAG data provided."),
            new SystemMessage(searchData ? `Search Data: ${searchData}` : "No search data provided."),
            new HumanMessage(`Chat memory: ${ctx.processedChatHistory}`),
            new HumanMessage(`User's query: ${ctx.prompt}`)
        ]);
        console.log("Helios Execution Plan:", planAgent);
        console.log("Helios metadata", metadata)
        ctx.HELIOS_Execution_Plan = planAgent.plan.join(" \n ");
        const planXML = `<executionPlan>
${planAgent.plan.map(step => `<step>${step}</step>`).join("\n")}
        </executionPlan>`;
        ctx.HELIOS_finalAnswer += planXML
        ctx.socket?.emit("HELIOS_Execution_Plan", planXML);
        console.log(ctx, "final context object");
        // retrieve self improvement data and add to context    
        const selfImprovementRag = await queryPinecone(
            metadata.shortenQueryForRag || "RAG Frameworks",
            20,
            {
                indexName: "selfimprove",
                namespace: "selfImprove",
                embeddingModel: textLarge3,
                dimension: 1024
            },
            {
                rerank: true,
                rerankThreshold: 40
            }
        )

        if (selfImprovementRag && selfImprovementRag?.length > 0) {
            ctx.HELIOS_selfImproved = selfImprovementRag.map(d => d.pageContent).join("\n")
            ctx.HELIOS_finalAnswer += `<selfImprovementDataRetrieved>
            Retrieved previous learning about ${metadata.domain} </selfImprovementDataRetrieved>`
            ctx?.socket?.emit("HELIOS_selfImproved", "Retrieved Previous Learning About " + metadata.domain);
        }

        return {
            heliosWorkDone: "Context Building Done !"
        }

    } catch (error) {
        console.error("Error in heliosRunner:", error);
        throw error;
    }
}

// (
//     async function () {
//         const d = await heliosContextCreation({
//             prompt: "Generate evidence-based, legally compliant expert witness briefs for court proceedings,synthesizing case data, forensic reports, and policy context.",
//             processedChatHistory: "=",
//             isAdmin: true,
//         })
//         console.log(d);
//         await new Promise(res => setTimeout(res, 1000 * 1000)); // wait for 1000 seconds
//     }
// )();