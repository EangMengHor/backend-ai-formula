import { queryPinecone } from "../../src/services/pineconeStore.js";
import { OpenAIEmbeddings } from "@langchain/openai";
import { embeddingAda2 } from "../../src/services/lang/llmModels.js";
import { addDocuments } from "../../src/services/pineconeStore.js";
import envVariables from "../../src/config/envConfig.js";
import { textLarge3 } from "../../src/config/constants.js";

export async function storeRag() {
    try {
        const longTermImprovements = [
            "Integrate cross-referenced citations from authoritative sources to strengthen factual grounding.",
            "Expand the methodology section with step-by-step clarity to increase reproducibility.",
            "Highlight jurisdiction-specific legal precedents that directly support the argument.",
            "Add comparative analysis with similar past cases to contextualize current findings.",
            "Ensure inclusion of quantitative metrics to validate qualitative claims.",
            "Incorporate adversarial perspectives and systematically refute them for completeness.",
            "Include data visualizations (charts, graphs, timelines) to improve reader comprehension.",
            "Strengthen the executive summary with explicit key takeaways and actionable outcomes.",
            "Expand footnotes with links to original datasets for transparency.",
            "Add a section mapping the argument against compliance frameworks for audit readiness.",
            "Explicitly identify assumptions and limitations to preempt counterarguments.",
            "Cross-check statistical models with alternative approaches to validate robustness.",
            "Provide plain-language summaries for non-expert stakeholders.",
            "Include ethical considerations and potential biases in data interpretation.",
            "Integrate chronological sequencing of events to clarify causation chains.",
            "Add section headers with consistent numbering for navigability.",
            "Summarize long paragraphs into bullet-point checklists for quick reference.",
            "Link recommendations to measurable KPIs to support implementation tracking.",
            "Include a glossary of specialized terms for clarity.",
            "Provide alternate scenarios and outcomes under different parameter assumptions.",
            "Reorganize content into thematic clusters to enhance logical flow.",
            "Include jurisdictional disclaimers where applicable to avoid over-generalization.",
            "Expand contextual background to situate the current issue historically.",
            "Strengthen transitions between sections to improve narrative coherence.",
            "Add references to relevant international standards for global applicability.",
            "Explicitly document methodology for evidence collection to satisfy due process.",
            "Add appendices containing raw data for independent verification.",
            "Incorporate expert commentary to validate conclusions.",
            "Identify and label critical decision points in analysis for clarity.",
            "Provide cost-benefit breakdowns to support recommendations."
        ]

        const domain = "legal forensics";
        const embedder = new OpenAIEmbeddings({
            openAIApiKey: envVariables.OPENAI_API_KEY,
            model: textLarge3,
            dimensions: 1024
        });

        const documents = [
            {
                pageContent: longTermImprovements.join("\n"),
                metadata: { domain }
            }
        ]

        const namespace = "selfImprove";
        const indexName = "selfimprove";

        const pineconeAddDocumentWithRetry = addDocuments
        const pinecone = await pineconeAddDocumentWithRetry({
            documents,
            embedder,
            indexName,
            chunkOverlap: 20,
            chunkSize: 150,
            namespace,
        })

        console.log("RAG Store Complete:", pinecone);
    } catch (error) {

        console.error("Error in storeRag:", error);

    }
}

storeRag().then(() => {
    console.log("RAG storage process finished.");
    process.exit(0);
}).catch((err) => {
    console.error("RAG storage process encountered an error:", err);
    process.exit(1);
});

// export async function getRag() {
//     try {

//         const data = await queryPinecone(
//             "expert witness briefs",
//             20,
//             {
//                 indexName: "selfimprove",
//                 namespace: "selfImprove",
//                 embeddingModel: textLarge3,
//                 dimension: 1024
//             },
//             {
//                 rerank: true,
//                 rerankThreshold: 40
//             }
//         )
//         console.log("RAG Query Complete:", data);
//     } catch (error) {

//         console.error("Error in getRag:", error);

//     }
// }

// getRag().then(() => {
//     console.log("RAG query process finished.");
//     process.exit(0);
// }).catch((err) => {
//     console.error("RAG query process encountered an error:", err);
//     process.exit(1);
// });