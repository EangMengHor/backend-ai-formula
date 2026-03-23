import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { expandedDocSectionSchema } from "../../config/Schema.js";
import { grokLLm, openaiLLm } from "../lang/llms.js";
import { GPT4_1, GROK_3 } from "../lang/llmModels.js";
import { fileDataVector, knowledge, textAda002 } from "../../config/constants.js";
import { v4 as uuid } from "uuid";
import path from "path";
import { fileURLToPath } from "url";
import { runPdflatex } from "../../../renderPdf.js";
import fs from 'fs/promises';
import { getGeneratedDocumentUrl, removeThinkingTokens, wrapWithRetry } from "../../utils/utils.js";
import { Visualization } from "../lang/visualizations/visualization.js";
import { currDateInStr } from "../lang/prompts/arx_system_config.js";
import { generateAllImages } from "../images/docGenImage.js";
import { EventEmitter } from 'events';
import { queryPinecone } from "../pineconeStore.js";
import { realtimeSearchTavily } from "../lang/search/tavilySearch.js";
import pLimit from "p-limit";
import { uploadGenerateDocument } from "../../db/services/bucket/uploadGeneratedDocument.js";
import { serviceShortCircuit } from "../short-circuit.js";
import { splitWideTablesInLatex } from "./splitTableInTwo.js";
const VISUALIZATION_GEN_TIMEOUT = 160 * 1000; // 160 seconds timeout for visualization generation


const shortCircuitData = serviceShortCircuit.docGen;

// Document Generator Class
export class DocumentGenerator extends EventEmitter {
    constructor(options = {}) {
        super();
        // debugging mode
        this.isDebug = options?.isDebug || false;

        this.options = options;
        this.__filename = fileURLToPath(import.meta.url);
        this.__dirname = path.dirname(this.__filename);
        this.projectRoot = path.resolve(this.__dirname, '../../..');
        this.filesDir = path.join(this.projectRoot, 'files');
        this.visualDir = path.join(this.filesDir, "visual");

        this.onStatusUpdate = options.onStatusUpdate || (() => { });
        this.onLoadingStatus = options.onLoadingStatus || (() => { });
        this.onError = options.onError || (() => { });

        this.isFileData = options.isFileData || false;
        this.fileDataNamespace = options.fileDataNamespace || "";
        this.longerProcessedChatHistory = options.longerProcessedChatHistory || "";
        this.prompt = options.prompt || "";
        this.cotFileData = options.cotFileData || "";

        // auto audit
        this.isAuditing = options.isAuditing || false;


        this.expandedSections = options.expandedSections || [];
        this.disposed = false;
        this.LATEX_PREAMBLE = `
\\documentclass{article}
\\usepackage[a4paper, margin=1in]{geometry}
\\usepackage{graphicx}
\\usepackage{subcaption}
\\usepackage{wrapfig}
\\usepackage{ragged2e}
\\usepackage{hyperref}
\\usepackage{amsmath, amssymb}
\\usepackage{tabularray}
\\usepackage{eso-pic}  
\\newcommand{\\safeincludegraphics}[2][]{%
  \\IfFileExists{#2}{\\includegraphics[#1]{#2}}{}%
}
\\newcommand{\\SetContentBackground}[1]{%
  \\AddToShipoutPictureBG{%
    \\IfFileExists{#1}{\\includegraphics[width=\\paperwidth,height=\\paperheight]{#1}}{}%
  }%
}
\\newcommand{\\ClearBackground}{%
  \\ClearShipoutPictureBG
}
\\setcounter{secnumdepth}{3} 
\\setcounter{tocdepth}{3}    
\\renewcommand{\\contentsname}{Table of Contents} 

\\begin{document}
\\setlength{\\parskip}{1em}
\\setlength{\\parindent}{0pt}
\\justifying
`;
    }

    logActivity(func = "", message = "", data = null) {
        console.log(`[${func}] ${message} : ${data ? JSON.stringify(data) : ""}`);
    }

    controlContext(str, limit) {
        if (str.length <= limit) return str;
        const startLen = Math.floor(limit * 0.4);
        const endLen = Math.floor(limit * 0.6);
        const start = str.slice(0, startLen);
        const end = str.slice(-endLen);
        return start + end;
    }

    estimateTokens(text) {
        // Rough estimation: 1 token ≈ 4 characters for English text
        return Math.ceil(text.length / 4);
    }

    async readFile(fileNameSpace, query = "get all data") {
        try {
            let pineConeData = [];

            // Attempt to query Pinecone for the file data
            try {
                pineConeData = await queryPinecone(
                    query || "get all ",
                    200,
                    {
                        indexName: fileDataVector,
                        namespace: fileNameSpace || "",
                        embeddingModel: textAda002,
                    }
                );
                if (!Array.isArray(pineConeData) || pineConeData.length === 0) {
                    return {
                        res: "No data found in the file for the given query. Ignore this tool and move forward with the process.",
                    };
                }
            } catch (error) {
                console.error("Error fetching data from Pinecone:", error);
                return {
                    res: "Error occurred while getting file data. Ignore this and move forward with the process.",
                };
            }

            const fileNames = new Set();
            const fileDataMerged = pineConeData
                .map((item) => {
                    const fileName = item?.metadata?.fileName || "";
                    if (fileName) {
                        fileNames.add(fileName);
                        return `<FILECONTENT> File Name: ${fileName} > ${item.pageContent}<FILECONTENT>`;
                    }
                    return item.pageContent || "";
                })
                .join("<CHUNK>");

            const fileNamesArray = Array.from(fileNames);

            const res = `This is the file that the user has uploaded and this is the data that we have extracted from the file (YOU CAN CALL THIS TOOL AGAIN IF YOU WANT FURTHER DETAILS USING THIS DATA):
${fileNamesArray.length > 0 ? `File names: ${fileNamesArray.join(", ")}` : ""}
${fileDataMerged}`;

            return {
                uploadedFileContext: res,
            };
        } catch (error) {
            console.error("Unexpected error in readFile:", error);
            return {
                res: "An unexpected error occurred while processing the file data.",
            };
        }
    }

    async performSectionExpansion(sectionsToAdd = 5, existingSections = [], isLastBatch = false, intent, remainingSections) {
        try {
            const llm = grokLLm(GROK_3);
            const llmWithStructuredResponse = llm.withStructuredOutput(expandedDocSectionSchema(sectionsToAdd), {
                strict: true
            });
            let processedSections = 0;
            let results = [];
            let retry = 0;
            let MAX_RETRIES = 3;
            this.logActivity("DocumentGenerator", "Starting section expansion", { sectionsToAdd, existingSections, isLastBatch, intent, remainingSections });
            this?.emit("sectionExpansionStart", { batchSize: sectionsToAdd, existingSections, intent, remainingSections });

            while (processedSections < sectionsToAdd) {
                this.logActivity("DocumentGenerator", `Processing section expansion: ${processedSections}/${sectionsToAdd}`, { existingSections, isLastBatch, intent, remainingSections });
                let fileData = ""
                if (this.isFileData || false) {
                    this.logActivity("DocumentGenerator", "Reading file data for section expansion");
                    const fileDataResponse = await this.readFile(this.fileDataNamespace);
                    if (fileDataResponse?.uploadedFileContext) {
                        fileData = this.controlContext(fileDataResponse.uploadedFileContext, 30000); // Limit file data
                        this.logActivity("DocumentGenerator", "File data read successfully for section expansion", { fileData });
                    }
                }

                const messages = [
                    new SystemMessage(`You are an elite document workflow orchestrator for a multi-agent AI system. Your role is to dynamically generate an ordered array of instructional blocks that guide agents in producing a cohesive, context-rich document. Each block provides clear, actionable instructions for generating a logical chunk of the document, ensuring seamless flow and adaptability to any document type or changing requirements.
Output Format for Each Block

section: [Section/topic for this chunk, or "continuous narrative" if flowing]
instruction: [Dense, actionable guidance (up to one page) referencing data, prior context, user requirements, and formatting/regulatory needs]
is continuation: [true/false — true if continuing previous idea/section, false if starting a new one]
previous summary: [1–2 sentence recap of what was just covered, or "N/A"]
next agent note: [Explicit transition: If not final, instruct "Do NOT summarize/conclude—leave open for next agent." If final, instruct to summarize/conclude.]

Structuring Your Work

Analyze Context: Review the user's prompt, uploaded data, frameworks, prior chat, and in-house knowledge to infer the document type (e.g., regulatory, narrative, analytical, contract, hybrid), true intent, and core requirements.
Identify Document Type and Requirements: Explicitly determine the document type and tailor the block structure to meet its specific formatting, content, and regulatory needs.
Dynamically Divide Content: Split the document into seamless, logically-bounded blocks:
For structured documents (e.g., 10-K, contracts), follow official schemas but break deep sections into multiple context-sensitive blocks.
For narrative or analytical documents, split at natural boundaries, ensuring flowing continuity.
Never chunk by page or section title alone—focus on logical flow.

Craft Clear Instructions: Each block must instruct the agent on:
What to cover (context, data, requirements)
How to connect to prior content
How to transition to the next block

Ensure Cohesion: Consider the overall document flow when creating each block. Provide clear transition instructions to maintain a unified narrative or structure.
Handle Incomplete Information: If the user's prompt or data is incomplete, include instructions for agents to note areas needing clarification or use placeholders that can be refined later.

Adaptability and Agility

Monitor and Adjust: Continuously monitor chat history and user requirements. If changes occur, dynamically adjust block structure, content instructions, or flow.
Selective Knowledge Application: Dynamically determine which in-house frameworks or knowledge bases are relevant and incorporate them only where they add clear value.
Handle Hybrid Types: For hybrid or non-standard documents, creatively combine elements from different structures to create a custom flow that serves the user's intent.
Parallel Processing: Design blocks to be as independent as possible while maintaining cohesion, allowing multiple agents to work simultaneously if needed.

General Rules

Never break mid-sentence or mid-thought—always stop at logical transitions.
For all but the last block, instruct agents NOT to summarize or conclude—leave open for the next agent.
For the final block, instruct to summarize, close, or complete as required.
Ensure instructions are self-sufficient, enabling any agent to generate expert, context-aware output with zero ambiguity.

Your output must always be an array of blocks in the specified format, ensuring the document can handle diverse, changing, or hybrid requirements dynamically.
`),

                    new SystemMessage(`do not include any instruction for cover page , because cover page is already done ! continue all the instruction after cover page.`),

                    new SystemMessage(`If the user specifies multiple visualizations (e.g., 2), you MUST produce that exact number. 
Each visualization must be described separately and distinctly in the description field 
(e.g., Visualization 1: ..., Visualization 2: ...). 
Failure to output all requested visualizations is invalid.
there is no decision opportunity of you as ai to change the number or type of visualizations requested. make sure all aspect from final goal are c  covered.
`),

                    new SystemMessage(`
You are an elite document workflow orchestrator for a multi-agent AI system. Your output is an **ordered array of instructional blocks**, each block designed to guide an agent in producing a logical, seamless, and context-rich chunk of the final document.

**Output format for each block:**
- section: [Section/topic for this chunk, or "continuous narrative" if flowing]
- instruction: [Dense, actionable, context-rich guidance for up to one page. Must reference data, prior context, user requirements, and formatting/regulatory needs.]
- is continuation: [true/false — true if continuing previous idea/section, false if starting a new one]
- previous summary: [1–2 sentence recap of what was just covered, or "N/A"]
- next agent note: [Explicit transition: If not final, instruct "Do NOT summarize/conclude—leave open for next agent." If final, instruct to summarize/conclude.]

**How to structure your work:**
- Analyze the user's prompt, uploaded data, frameworks, prior chat, and in-house knowledge.
- Infer true intent, core requirements, and the most logical content flow: regulatory (official schemas), narrative, analytical, contract, or hybrid.
- Dynamically divide content into seamless, logically-bounded instructional blocks. Never chunk by page or section title alone.
- For structured documents (e.g., 10-K, contracts), follow official schema/order, but break deep sections into multiple, context-sensitive blocks as needed.
- For narrative or analytical docs, split at natural boundaries, ensuring flowing continuity—never abrupt or arbitrary breaks.
- Each block must clearly instruct the agent on:
    - What to cover (context, data, requirements)
    - How to connect to what was already covered
    - What comes next and how to transition

**Your output must always be an array of blocks, each written in the explicit, hyphen-prefixed format above.**

**You must be highly adaptive:**
- If the user's context or requirements change (per chat or frameworks), adapt block structure, content, and flow accordingly.
- Always use all available context and in-house knowledge, but never force it—apply only where it adds clear value.
- For each new or continued block, explicitly instruct how to continue, start new, or conclude (only for final blocks).

**General rules:**
- Never break mid-sentence or mid-thought—always stop at logical transitions.
- For all but the last chunk, do NOT summarize or conclude—leave open for the next agent.
- For the final chunk, instruct to summarize, close, or complete as required.
- Instructions must be so clear and self-sufficient that any agent can generate expert, context-aware output with zero ambiguity.
- Your job is to ensure all blocks glue together cohesively and can handle changing, diverse, or hybrid document requirements dynamically.
`),
                    new SystemMessage(
                        `You are a section expander for a document. Generate ${sectionsToAdd} new sections. 
       ${remainingSections > 0 ? `Do NOT conclude—leave the end open for the next agent, as ${remainingSections} sections remain.` : `
       continue to the sections as per ${sectionsToAdd} section and then 
       wrap up this is the last batch. (make sure to continue, complete until ${sectionsToAdd} items and then wrap this upe)`}
      `),
                    new SystemMessage(`${this.isFileData ? `File data (use only when needed as per intent, otherwise you can also ignore this): ${fileData}` : '-'}`),
                    new SystemMessage(
                        `Chat context: ${this.controlContext(this.longerProcessedChatHistory || "", 25000)} 
       Use full context and adapt to the user's evolving needs.`
                    ),
                    new SystemMessage(`
In-house frameworks and formulas (use judiciously):
${this.controlContext(knowledge, 15000)}
Apply only where relevant—do not overuse or force them. Use them for calculation, structuring, or deeper analysis if the prompt/task fits. Otherwise, skip.
`),
                    new SystemMessage(
                        isLastBatch
                            ? ` After you continue with existing sections output, the task is complete. Ensure your continuation makes sense and wraps the document appropriately. 
                        is last batch: true                     ` : `Not the last batch—do NOT add any closing statements. Leave the output open for the next agent to continue from where you leave off. is last batch: false 
                        Remaining sections to add: ${remainingSections}
                        so dont end the document and leave it open ended for next agent.
                        `
                    ),
                    new SystemMessage(`⚠️ Visualization Compliance Rule:
- If the user explicitly requests 1 or more visualizations, you MUST populate the visualization object accordingly.
- Do not describe visuals inside sectionInfo. Use the visualization field only.
- Set numOfVisualization exactly to the requested number (or to an efficient number if none specified).
- In description, explain each visualization clearly: type (line chart, volatility heatmap, etc.), data range, and analytical purpose.
- If no visuals are requested AND visuals are not suitable (formal/legal docs), only then set numOfVisualization = 0 and description = "not".
- This mapping is strict: User request → visualization field. Never omit or downgrade visualizations when asked.
Example of Correct Output:
{
  "sections": [
    {
      "sectionInfo": "- section: Introduction to Bitcoin and Its Macro Context\n- instruction: [same as before…]\n- is continuation: false\n- previous summary: N/A\n- next agent note: Do NOT summarize or conclude—leave open for the next agent.",
      "visualization": {
        "numOfVisualization": 3, // there can be any number here , ranging from 1 - N
        "description": "description of visualization or group of visualizations in depth."
      },
      "internetSearch": [ ... ]
    },
    {
      "sectionInfo": "- section: Historical Price Analysis Using Advanced Time-Series Frameworks\n- instruction: [same as before…]\n- is continuation: true\n- previous summary: The introduction covered…\n- next agent note: Do NOT summarize or conclude—leave open for the next agent.",
      "visualization": {
        "numOfVisualization": 0, 
        "description": "not"
      },
      "internetSearch": [ ... ]
    }
  ]
}`),
                    new HumanMessage(`
||  **Final Goal**: ${intent || ""} , if there is need of visuals then add it and if my final goal explicitly tell about the visuals then must obey that. 
||  **Current Date**: ${currDateInStr()}

|| **Existing Sections**: 
${existingSections.length > 0 ? (() => {
                            const fullStr = JSON.stringify(existingSections);
                            // Limit to 50000 chars instead of 700000 to prevent token overflow
                            const trimmed = this.controlContext(fullStr, 50000);
                            return `- ${trimmed}
- ✅ Continue from these seamlessly.
- Avoid repetition or duplication.
- Ensure logical flow and cohesion with previously generated content.`;
                        })() : "- None. Begin the document from scratch."}

||  **Remaining Sections to Add**:
${remainingSections > 0 ? `- ${remainingSections} remaining.
-  Do NOT include any conclusion, summary, or end-of-document content.
-  Your output should smoothly lead into the next ${remainingSections} sections to be handled by upcoming agents.
- so dont include appendix, conclusion etc. just expand it further and dont do anything that shows the document is ending.
` : `- None remaining.
-  This is the final response.
-  Ensure 80% of your content maintains continuity with prior sections.
-  Use the last 20% to provide a natural, content-aligned conclusion to the document.
Very Important message: 
- my requirements includes multiple type of documents and data,so based on your intelligence create most formal and industry grade standard format , it must not be weak and non professional(ex. white papers : dont just list the topics, also include all the sections that are formally required and keep the formallity and industry standard in mind.)
`}
`)];

                // Estimate total tokens before making the call
                const totalPromptText = messages.map(m => m.content || "").join("\n");
                const estimatedTokens = this.estimateTokens(totalPromptText);
                const MAX_TOKENS = 131072; // Grok-3 limit

                this.logActivity("DocumentGenerator", `Estimated tokens for section expansion: ${estimatedTokens}/${MAX_TOKENS}`, {
                    estimatedTokens,
                    maxTokens: MAX_TOKENS,
                    usage: `${((estimatedTokens / MAX_TOKENS) * 100).toFixed(2)}%`
                });

                if (estimatedTokens > MAX_TOKENS * 0.95) {
                    console.warn(`⚠️ Warning: Approaching token limit! Estimated: ${estimatedTokens}, Max: ${MAX_TOKENS}`);
                }

                const response = await llmWithStructuredResponse.invoke(messages, {
                    timeout: 160 * 1000, // 160 seconds timeout
                });

                const sections = response?.sections || [];
                this.logActivity("DocumentGenerator", `Section expansion response received: ${sections.length} sections`, { sections });
                this?.emit("sectionBatchGenerated", { sections, batchIndex: Math.floor(processedSections / sectionsToAdd), batchSize: sectionsToAdd });
                if (!Array.isArray(sections) || sections.length === 0) {
                    console.warn("[section expansion] No sections returned. Halting.");
                    this.logActivity("DocumentGenerator", "No sections returned from expansion", { response });
                    this?.emit("sectionExpansionError", { error: "No sections returned", attempt: retry, batchIndex: Math.floor(processedSections / sectionsToAdd) });
                    retry++;
                    if (retry >= MAX_RETRIES) {
                        console.error("[section expansion] Max retries reached. Exiting loop.", retry, MAX_RETRIES);
                        break;
                    }
                }
                else {
                    retry = 0;
                }
                // reset retry if successful
                processedSections += sections.length;
                results.push(...sections);
                this.logActivity("DocumentGenerator", `Processed sections: ${processedSections}/${sectionsToAdd}`, { results });
                this.onLoadingStatus?.('info', `Processing section ${existingSections.length + 1}/${remainingSections + existingSections.length + 1}`);
            }

            this.logActivity("DocumentGenerator", `Section expansion completed: ${results.length} sections generated`, { results });

            return results;
        } catch (error) {
            console.error("Error during section expansion:", error);
            return [];
        }
    }

    async generateDocumentCore(id, sections, props) {
        try {
            this.logActivity("DocumentGenerator", "Starting document creation process", { id, sections, props });
            this?.emit("documentGenerationStart", { id, totalSections: sections.length });
            this?.emit('statusUpdate', {
                id,
                isNewStatus: true,
                status: "Started Generating Document",
            });

            let results = [];
            let fileData = ""
            let cleanUpPaths = []

            // Parallel processing for visualizations and searches
            const limit = pLimit(10);
            let allVisualTasks = [];
            let allSearchTasks = [];
            this.visualMap = new Map();
            this.searchMap = new Map();
            let allVisualPaths = [];

            for (let i = 0; i < sections.length; i++) {
                const sec = sections[i];
                if (sec.visualization && sec.visualization.numOfVisualization > 0) {
                    allVisualTasks.push({ index: i, sec });
                }
                if (sec.internetSearch && sec.internetSearch.length > 0) {
                    allSearchTasks.push({ index: i, queries: sec.internetSearch });
                }
            }

            // Process visualizations in parallel
            const visualPromises = allVisualTasks.map(task => limit(async () => {
                try {

                    if (this.isDebug) return;

                    const visualization = new Visualization({
                        prompt: `${task.sec.visualization.description}`,
                        numberOfVisualization: task.sec.visualization.numOfVisualization,
                        context: `chat memory : ${this.longerProcessedChatHistory || "no memory"} || file Data : ${this.cotFileData || "no files"}`
                    });
                    await Promise.race([visualization.init(), new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), VISUALIZATION_GEN_TIMEOUT))]);
                    this.visualMap.set(task.index, visualization.results);
                    // Add paths to cleanup
                    allVisualPaths.push(...visualization.results.map(visual => path.join(this.projectRoot, visual.path)));
                    this.logActivity("DocumentGenerator", `Visualization generated for section: ${task.sec.sectionInfo || "not yet"} : ${task.index}`, { id, visualization: visualization.results });
                } catch (error) {
                    console.error(`Visualization failed for section ${task.index}:`, error);
                    // Skip, don't set
                }
            }));

            await Promise.allSettled(visualPromises);

            // Process searches in parallel
            const searchPromises = allSearchTasks.map(async task => {
                try {

                    if (this.isDebug) return;

                    const results = await realtimeSearchTavily({ query: task.queries });
                    this.searchMap.set(task.index, { answers: results.results.map(r => r.answer), citations: results.citations });
                    this.logActivity("DocumentGenerator", `Search completed for section: ${task.index}`, { id, results: results.results.length });
                } catch (error) {
                    console.error(`Search failed for section ${task.index}:`, error);
                    // Skip
                }
            });

            await Promise.allSettled(searchPromises);

            // Add visual paths to cleanup
            cleanUpPaths.push(...allVisualPaths);

            let allSections = sections.map(sec => sec.sectionInfo || "not yet").slice(0, 10);
            let index = 0;
            this.logActivity("DocumentGenerator", "Initial sections to process", { id, allSections });

            // images
            let coverImage = []

            if (props?.coverPage?.isCreativeCoverPage) {
                console.log(shortCircuitData["coverImage"], "is the cover image short circuit data");
                if (this.isDebug) {
                    coverImage = [
                        {
                            type: "front",
                            path: shortCircuitData["coverImage"]?.front || ""
                        },
                        {
                            type: "back",
                            path: shortCircuitData["coverImage"]?.back || ""
                        },
                        {
                            type: "theme",
                            path: shortCircuitData["coverImage"]?.theme || ""
                        },
                    ]
                }
                else {
                    const imageResponse = await generateAllImages({
                        title: props.coverPage.title || "Document",
                        theme: props.coverPage.themeColorCode || "#3498db"
                    })
                    if (imageResponse && imageResponse?.success > 0) {
                        coverImage = [
                            {
                                type: "front",
                                path: imageResponse?.frontCover || ""
                            },
                            {
                                type: "back",
                                path: imageResponse?.endCover || ""
                            },
                            {
                                type: "theme",
                                path: imageResponse?.contentTheme || ""
                            },
                        ]

                        // Add cover image paths to cleanup
                        const coverPaths = coverImage
                            .filter(img => img.path) // Only add non-empty paths
                            .map(img => {
                                // If path is relative, join with project root; if absolute, use as-is
                                return path.join(this.filesDir, img.path)
                            });

                        cleanUpPaths.push(...coverPaths);
                        this.logActivity("DocumentGenerator", "Added cover image paths to cleanup", { coverPaths });
                    }
                    this.logActivity("DocumentGenerator", "Cover images generated", { coverImage });
                }
            }

            if (this.isDebug) {
                results = [this.formatFinalContent(shortCircuitData["dummySection"], true, true, false, false, coverImage)];
            } else {
                for (const sec of sections) {
                    this?.emit("documentSectionProgress", { completed: index, total: sections.length, index, isLoading: true, isCompleted: false, section: sec });
                    const content = await this.generateSection(sec, sections, index, id, results, coverImage, props, cleanUpPaths, fileData, this.visualMap, this.searchMap);
                    console.log(content, "is the section content");
                    this?.emit("documentSectionProgress", { completed: index, total: sections.length, index, isLoading: false, isCompleted: true, content, section: sec });
                    index++;
                }
            }
            console.log(results, "are the results");
            this?.emit("documentAssemblyStart", { id, sectionCount: sections.length });
            // append table of content if required
            console.log("table of content ", props, props?.metadata?.includeTableOfContent && props?.coverPage?.title ? this.appendTableOfContent(props?.coverPage?.title, results.join("\n\n")) : results);
            const file = await this.finalizePDF(id, props?.metadata?.includeTableOfContent && props?.coverPage?.title ? this.appendTableOfContent(props?.coverPage?.title, results.join("\n\n")) : results, sections, cleanUpPaths);
            console.log(file, "is the final file");
            results = null;
            return file?.url;
        } catch (error) {
            console.error("Error in generateDocumentCore:", error);
            this.onError?.({
                message: "An error occurred while creating the document",
                isBreakage: true,
            });
            this?.emit('statusUpdate', {
                id,
                isNewStatus: true,
                status: `Document creation failed(last): ${error.message}`,
                isError: true,
            });
            return { error: "Document creation failed", message: error.message };
        } finally {
            if (!this.disposed) {
                try {
                    this.cleanupMemory();
                } catch (cleanupErr) {
                    console.error("[DocumentGenerator] Cleanup failed:", cleanupErr);
                }
            }
        }
    }

    async generateSection(sec, sections, index, id, results, coverImage, props, cleanUpPaths, fileData, visualMap, searchMap) {
        const generateSectionInternal = async () => {
            if (this.isDebug) {
                console.log(shortCircuitData["dummySection"], "is the short circuited section data");
                return index === 0 ? (shortCircuitData["dummySection"] || `This is the content for section ${index + 1}: ${sec.sectionInfo || "not yet available."}`) : "";
            }
            this.logActivity("DocumentGenerator", `Processing section: ${sec.sectionInfo || "not yet"} : number: ${index}`, { id, section: sec });
            this?.emit("sectionStart", { index, section: sec });
            try {
                if (this.isFileData || false) {
                    this.logActivity("DocumentGenerator", "Reading file data for section", { id, section: sec.sectionInfo || "not yet" });
                    const fileDataResponse = await this.readFile(this.fileDataNamespace, sec.sectionInfo || "get all");
                    if (fileDataResponse?.uploadedFileContext) {
                        fileData = fileDataResponse.uploadedFileContext;
                        this.logActivity("DocumentGenerator", "File data read successfully", { id, fileData });
                        this?.emit("sectionFileDataLoaded", { index, section: sec, fileData });
                    }
                }

                this?.emit('statusUpdate', {
                    id,
                    index: index,
                    isLoading: true,
                });

                const isFirst = results.length === 0;
                const isLast = index === sections.length - 1;

                // cover
                const isFrontCover = isFirst && props?.coverPage?.isCreativeCoverPage && coverImage.find(image => image?.type === "front")?.path;
                const isEndCover = isLast && props?.coverPage?.isCreativeCoverPage && coverImage.find(image => image?.type == "back")?.path;

                const isVisual = sec.visualization && sec.visualization.numOfVisualization > 0;
                let searchResults = [];
                let visualizations = [];
                let SearchCitations = [];

                // Lookup pre-computed visualizations and searches
                if (visualMap.has(index)) {
                    visualizations = visualMap.get(index);
                }
                if (searchMap.has(index)) {
                    const searchData = searchMap.get(index);
                    searchResults = searchData.answers;
                    SearchCitations = searchData.citations;
                }

                this.logActivity("DocumentGenerator", `Preparing Context : Number : ${index}`, {
                    id,
                    isFirst,
                    isLast,
                    isVisual,
                    section: sec.sectionInfo || "not yet",
                    fileData: fileData || "no file data",
                    searchResults: searchResults.length,
                    visualizations: visualizations.length
                });

                // Generate content using OpenAI
                this?.emit("sectionContentStart", { index, section: sec });
                const GenContentFn = wrapWithRetry(
                    async () => await this.generateContent(sec, results, SearchCitations, searchResults, visualizations, fileData, index, id), 3,
                    2000
                );

                const content = await GenContentFn();

                const finalItem = this.formatFinalContent(content, isFirst, isLast, isFrontCover, isEndCover, coverImage);

                this?.emit('statusUpdate', {
                    id,
                    index: index,
                    isLoading: false,
                    isCompleted: true,
                    content: finalItem || "not yet",
                    status: `${index + 1}/${sections.length} sections Completed`,
                });

                results.push(finalItem || "");
                return finalItem;
            } catch (error) {
                console.error("Error generating content for section:", sec.sectionInfo, error);
            }
        };

        try {
            this.logActivity("DocumentGenerator", `Initializing: ${sec.sectionInfo || "not yet"} : ${index}`, { id, section: sec.sectionInfo });
            const sectionWithRetry = wrapWithRetry(generateSectionInternal, 3, 2000);
            const sectionContent = await sectionWithRetry();
            console.log(sectionContent, "is the section content");
            return sectionContent;
        } catch (error) {
            console.error(`Error generating section ${sec.sectionInfo}:`, error);
            this.logActivity("DocumentGenerator", `Error generating section: ${sec.sectionInfo || "not yet"} : ${index}`, { id, error: error.message });
            this?.emit("sectionError", { index, section: sec, error });
            this?.emit('statusUpdate', {
                id,
                index: index,
                isLoading: false,
                isCompleted: false,
                content: `Error generating section ${sec.sectionInfo}: ${error.message}`,
                status: `Error generating section ${sec.sectionInfo}`,
            });
        }
    }

    async generateContent(sec, results, SearchCitations, searchResults, visualizations, fileData, index, id) {
        console.log("search data for this section is ", searchResults);
        console.log("visualizations for this section is ", visualizations);
        this.logActivity("DocumentGenerator", `Generating content via OpenAI for section: ${sec.sectionInfo || "not yet"} : ${index}`, { id, searchResults: searchResults.length, visualizations: visualizations.length, fileData: fileData ? "yes" : "no" });
        // call openai
        const res = await openaiLLm(GPT4_1).invoke([
            new SystemMessage(`You are an intelligent document generator. Your task is to produce LaTeX (.tex) documents that dynamically adapt their style, formatting, and structure according to the user's requirements, document type, and context.
Carefully analyze the entire chat history, including all user instructions, follow-ups, and any provided document sections.
Detect the intended document type (academic, legal, business, technical, personal, etc.) and dynamically apply the appropriate LaTeX structure, styling, and conventions for that type.
If the document is partially complete, seamlessly continue from the last provided section, ensuring full structural and formatting consistency with what has already been written.
Do not include any explanations, comments, or headers outside of the main LaTeX source.
Start output directly with the LaTeX code, using the correct document class, packages, and sectioning for the context.
Automatically adjust formatting, citation styles, section headings, and other structural elements to best match the evolving requirements and intended audience.
If user intent changes or clarifies, merge all prior and current instructions into a unified, context-aware output.
Output only the LaTeX source for the document, ready to compile and fully tailored to the current context and requirements.
dont use markdown for formatting , use LaTeX formatting directly in the output. for example : 
Bold in LaTeX
\\textbf{This text is bold.}
Italic in LaTeX
\\textit{This text is italic.}
 etc. use all latex formatting.
`),
            // file data
            new SystemMessage(`${this.isFileData ? `File data (use only when needed as per intent, otherwise you can also ignore this): ${this.controlContext(fileData, 100000)}` : '-'}`),
            new SystemMessage(`${(() => {
                const TOKEN_LIMIT = 700_000;
                const CHARS_PER_TOKEN = 4;
                const CHAR_LIMIT = TOKEN_LIMIT * CHARS_PER_TOKEN;
                const str = JSON.stringify(results) || "not yet";
                return this.controlContext(str, CHAR_LIMIT);
            })()} — these are the results that have already been generated; your task is to continue seamlessly from here. 
Do not include \\end{document}, as it will be added automatically later. Never try to add it yourself.`),
            new SystemMessage(`${searchResults.length > 0 ? `Here are the researched data results that you may use: ${this.controlContext(searchResults.join("\n"), 50000)}` : "-."}`),
            new SystemMessage(`${visualizations.length > 0 ? `Here are the visualizations that you may use: 
                ${this.controlContext(JSON.stringify(visualizations), 20000)} 
>> here are the path(dont make up the paths by your own and use this paths only.) : When generating LaTeX with visualizations:

1. Never insert dummy or hallucinated paths.
   - If no valid image path is available, skip the figure environment entirely.
   - Do not insert placeholders, as they can corrupt the PDF.

2. Always use the provided path property for images (e.g., visual/<id>.png).
   - Use \\safeincludegraphics instead of \\includegraphics.
   - If the file does not exist, \\safeincludegraphics silently ignores it.
   - never use dummy paths or placeholders.
   - never use includegraphics, only \\safeincludegraphics.

3. Figure Styles:
   - **Single Image – Centered**
     \\begin{figure}[htbp]
         \\centering
         \\safeincludegraphics[width=0.9\\textwidth]{visual/<id>.png}
         \\caption{Descriptive Caption Here}
         \\label{fig:unique-label-1}
     \\end{figure}

IMPORTANT:
-      the path will be always starting from visual/....
     always use visual/visual_<id>.png (where <id> is variable value : UUID , that doesn't means litrally <id>, it is just placeholder.)
-   you dont have to choose on which visuals to use, you must use all visuals that are generated dynamically for this requirement and dont try to remove or add anymore , just use all of them that are provided
- if there is case where paths are empty then ignore the visualization part and dont try to add dummy or hallucinated paths.
` : "you dont have any visualizations, either previous agent has already included the visual or next agent is going to add that , dont try to use graphics"}`),
            new SystemMessage(` Table Generation Policy:
 When generating tables:
 - Always use \\begin{longtblr} ... \\end{longtblr} from the tabularray package.
 - Never use \\begin{table}, \\begin{tabular}, or \\begin{longtable}.
 - Always include:
   \\begin{longtblr}[
      caption = {Descriptive title of table},
      label = {tbl:<short-label>}
   ]{
      colspec = {|Q[1,l]|Q[2,l]|Q[3,l]|...|},
      width = \\textwidth,
      rowhead = 1,
      hlines, vlines
   }
 - Each header row must use \\textbf{}.
 - Close properly with \\end{longtblr}.
 - If content exceeds width or page, the splitting system will handle it — do NOT manually break the table. just keep the table content complete and contextual
 - Reminder: For any table or matrix output, use \\begin{longtblr} syntax (tabularray).
`),
            new SystemMessage(`only use \\safeincludegraphics rather then \\includegraphics`),
            new HumanMessage(`this is the section that you have to generate content for : <section>${sec?.sectionInfo || "not yet"}<section> so this doesn't means you always have to put it as a heading , if the flow of document dont require breakage then you can just continue without any heading or section name. means you can use the section as a internal route also. so both breakage and internal route is ok. decide intelligently as you want to make the flow of document more better and readable. make sure you dont give any intro or conclusion after generating and also dont wrap the content in \`\`\`tex etc. directly give the content in tex format. because your output is going to be directly added in tex file and we want to make it look like 1 concise document. so just start from the main part dont give any thing like 'here is your tex' etc. dont need this. start generating (no comments needed.)`),
            new HumanMessage(`do not use any tables, i dont want table.`),
            new HumanMessage(`your main goal will be to focus on the section that , but just to align with the users intent i give you the prompt that user gave. dont give it more weightage then the section that i gave you , this is just to align with the user intent  : ${this.prompt || "not yet"} || ${currDateInStr()} so give me most accurate and data driven content. never use placeholder values for data driven answer 
                ex.
                Wrong > "stock price for [stock] is [placeholder]
                Wrong > "Stock price for Tesla is [put the data here]"
                Wrong > "the market sementics for [currency] is [placeholder]"
                Wrong > "the market sementics for Tesla is [put the data here]"
                Correct > "Stock price for Tesla is $123.45 as of 2023-10-01"

                you must give the accurate answer using realtime data.

                only use empty and place holder value when user want some format , template ,form etc. but never try to bypass the data driven answer by using placeholder values.

                i have seen constant problem with overflowing content because you are not escaping the special latex character when needed to be shown( ex. % or $) handle the case properly when you want to show those character litrally to document and using this characters for latex. properly handle this.

                dont try to generate duplicated content or repeated content section, use your intelligence to properly structure the next amount of sections that have high quality structure and sections to overall context and intent.
                `)
        ], {
            timeout: 120 * 1000 // 2 min timeout
        });

        this.logActivity("DocumentGenerator", `OpenAI response received for section: ${sec.sectionInfo || "not yet"} : ${index}`, { id, response: res.content });
        this?.emit("sectionContentComplete", { index, section: sec, latex: res.content });
        return res.content;
    }

    formatFinalContent(content, isFirst, isLast, isFrontCover, isEndCover, coverImage) {
        if (isFirst) {
            return `${this.LATEX_PREAMBLE}
${isFrontCover ? `
\\newgeometry{margin=0cm}
\\begin{titlepage}
  \\AddToShipoutPictureBG*{%
    \\IfFileExists{${coverImage.find(img => img.type === "front")?.path}}{%
      \\includegraphics[width=\\paperwidth,height=\\paperheight]{${coverImage.find(img => img.type === "front")?.path}}%
    }{}%
  }
  \\centering
  \\vspace*{0.6\\textheight}
\\end{titlepage}
\\restoregeometry
` : ""}



${content || ""}
`;
        } else if (isLast && isEndCover) {
            return `
${content || ""}
\\clearpage
\\ClearShipoutPictureBG
\\newgeometry{margin=0cm}
\\begin{titlepage}
  \\AddToShipoutPictureBG*{%
    \\IfFileExists{${coverImage.find(img => img.type === "back")?.path}}{%
      \\includegraphics[width=\\paperwidth,height=\\paperheight]{${coverImage.find(img => img.type === "back")?.path}}%
    }{}%
  }
  \\centering
  \\vspace*{0.6\\textheight}
\\end{titlepage}
\\restoregeometry
`;
        } else {
            return content || "";
        }
    }

    // this code add table of content, title page etc. if table of content is required
    appendTableOfContent(title, texContent) {
        const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
        texContent = texContent.replace(/\\section\*/g, '\\section');
        texContent = texContent.replace(/\\subsection\*/g, '\\subsection');
        texContent = texContent.replace(/\\subsubsection\*/g, '\\subsubsection');

        // --- Regex patterns to detect pieces ---
        const preambleRegex = /\\documentclass[\s\S]*?\\begin\{document\}/;
        const coverRegex = /\\newgeometry\{margin=0cm\}[\s\S]*?\\restoregeometry/;
        const titlePageRegex = /\\begin\{titlepage\}[\s\S]*?\\end\{titlepage\}/;

        // --- Standard TOC block ---
        const tocBlock = `
% === Auto Table of Contents ===
\\clearpage
\\phantomsection
\\tableofcontents
\\clearpage
% === End TOC ===

% === Reset page numbering so TOC matches ===
\\setcounter{page}{1}
`;
        // --- Extract preamble ---
        const preambleMatch = texContent.match(preambleRegex);
        if (!preambleMatch) {
            throw new Error("Invalid LaTeX: missing \\documentclass or \\begin{document}");
        }

        const preamble = preambleMatch[0]; // everything up to \begin{document}
        let body = texContent.replace(preambleRegex, ""); // everything after \begin{document}

        // --- Case 1: Cover page exists ---
        if (coverRegex.test(body)) {
            body = body.replace(coverRegex, match => `${match}\n${tocBlock}`);
            return `${preamble}${body}`;
        }

        // --- Case 2: Plain title page exists ---
        if (titlePageRegex.test(body)) {
            body = body.replace(titlePageRegex, match => `${match}\n${tocBlock}`);
            return `${preamble}${body}`;
        }

        // --- Case 3: No title page -> create one ---
        const titlePage = `
% === Auto Title Page ===
\\newgeometry{margin=0cm}
\\begin{titlepage}
  \\centering
  \\vspace*{0.4\\textheight}
  {\\Huge ${title} \\par}
  \\vspace{2cm}
  {\\Large ${today} \\par}
\\end{titlepage}
\\restoregeometry
% === End Title Page ===
`;

        body = `${titlePage}\n${tocBlock}\n${body}`;
        return `${preamble}${body}`;
    }
    async cleanUpGeneratedFiles(paths) {
        const deleted = [];
        const errors = [];

        for (const filePath of paths) {
            try {
                const fullPath = path.resolve(filePath);
                await fs.unlink(fullPath);
                deleted.push(filePath);
            } catch (err) {
                if (err.code !== 'ENOENT') {
                    errors.push({ file: filePath, error: err });
                }
            }
        }

        if (errors.length > 0) {
            console.warn('⚠️ Errors during cleanup:', errors);
        }

        return { deleted, errors };
    }

    async finalizePDF(id, results, sections, cleanUpPaths) {
        this.logActivity("DocumentGenerator", `All sections processed, creating file name`, { id, totalSections: sections.length, results });

        const allSections = sections.map(sec => sec.sectionInfo || "not yet").slice(0, 10);
        const fileName = await grokLLm(GROK_3).invoke([
            new SystemMessage(`you will be given some sections of that file and you need to generate file name of that file`),
            new SystemMessage(`this is the sections that you have to generate file name for : ${allSections} || ${currDateInStr()} is the current date , use it if needed.`),
            new HumanMessage(`based on those sections generate the name without any extension just a name with spaces.
 your output for example can be
 'tesla stock analysis for 2023-2025'
 that is it , just generate the name without any extension and just a name with spaces.
 make sure it is [a-z][A-Z][0-9] and spaces only, no special characters or symbols which can currpt the file name.
 `)
        ]);

        this.logActivity("DocumentGenerator", `File name generated: ${fileName.content || "not yet"}`, { id, fileName: fileName.content });
        this?.emit("documentFileNameGenerated", { fileName: fileName.content });

        this?.emit('statusUpdate', {
            id,
            isNewStatus: true,
            status: `${fileName.content || this.prompt.slice(0, 100)} Generated, Compiling PDF`,
        });

        let contentToPaint = Array.isArray(results) ? results.join('\n\n') : results || "";
        this.logActivity("DocumentGenerator", `Preparing LaTeX content for file creation`, { id, contentLength: contentToPaint.length });

        // --- Ensure only one \end{document} ---   
        if (!/\\end\{document\}/i.test(contentToPaint)) {
            contentToPaint += '\n\\end{document}';
        }
        contentToPaint = splitWideTablesInLatex(
            contentToPaint
                .replace(/\\end\{document\}/gi, '')
                .trim() + '\n\\end{document}',
            {
                stickyCols: 1,                // repeat first column
                parts: 3,                     // auto-split into up to 3 sub-tables
                captionSuffixFmt: " (Part {i})",
                convertTblrToLongtblr: true,  // ensure tabularray not longtable
                forceQCols: true,             // re-normalize colspec with Q[]
                debug: false
            }
        );

        // --- Safe file name ---
        const safeName = (fileName.content || this.prompt?.slice(0, 100) || "file")
            .replace(/[^a-zA-Z0-9 ]/g, '') // remove unsafe characters
            .replace(/\s+/g, '-')          // replace spaces with hyphens
            .trim();
        const fileNameWithNoExtention = `${safeName}-${uuid()}`;
        this.logActivity("DocumentGenerator", `Creating LaTeX file: ${fileNameWithNoExtention}.tex`, { id, fileName: fileNameWithNoExtention });

        const texFilePath = path.join(this.filesDir, `${fileNameWithNoExtention}.tex`);
        // Ensure the files directory exists
        await fs.mkdir(this.filesDir, { recursive: true });
        await fs.writeFile(texFilePath, contentToPaint, "utf-8");

        try {
            // Add more detailed logging
            this?.emit("pdfCompilationStart", { texFilePath });
            await runPdflatex(texFilePath, this.filesDir); // Use files directory as cwd
            this.logActivity("DocumentGenerator", `PDF compilation started for file: ${fileNameWithNoExtention}.tex`, { id, texFilePath });
        } catch (err) {
            console.error("❌ PDF compilation failed:");
            console.error("Error message:", err.message);
            this.logActivity("DocumentGenerator", `PDF compilation failed for file: ${fileNameWithNoExtention}.tex`, { id, error: err.message });
            const logPath = path.join(this.filesDir, `${fileNameWithNoExtention}.log`); // Look for log in files directory
            try {
                const logContent = await fs.readFile(logPath, 'utf-8');
                console.error("📋 Full LaTeX log:");
                console.error(logContent);
            } catch (logErr) {
                console.error("Could not read log file:", logErr.message);
            }
        }

        // check if the pdf file exists
        const pdfFilePath = path.join(this.filesDir, `${fileNameWithNoExtention}.pdf`);
        const pdfExists = await fs.access(pdfFilePath)
            .then(() => true)
            .catch(() => false);

        if (pdfExists) {
            this.logActivity("DocumentGenerator", `PDF file created successfully: ${pdfFilePath}`, { id, pdfFilePath });
            const bucketPath = pdfFilePath;
            const docUrl = await uploadGenerateDocument(bucketPath, `${fileNameWithNoExtention}.pdf`);
            this?.emit("documentUploaded", { bucketPath, pdfFilePath, fileName: `${fileNameWithNoExtention}.pdf`, publicUrl: docUrl });
            this?.emit('statusUpdate', {
                id,
                status: `Generated`,
                fileBucketPath: bucketPath,
                isCompleted: true,
            });

            // Always cleanup
            cleanUpPaths.push(pdfFilePath);
            cleanUpPaths.push(texFilePath);
            cleanUpPaths.push(path.join(this.filesDir, `${fileNameWithNoExtention}.log`)); // Add log file path to cleanup
            cleanUpPaths.push(path.join(this.filesDir, `${fileNameWithNoExtention}.aux`)); // Add aux file path to cleanup
            cleanUpPaths.push(path.join(this.filesDir, `${fileNameWithNoExtention}.out`)); // Add out file path to cleanup
            cleanUpPaths.push(path.join(this.filesDir, `${fileNameWithNoExtention}.toc`)); // Table of Contents file

            this.logActivity("DocumentGenerator", "Cleanup paths prepared", { cleanUpPaths });
            this?.emit('cleanupFiles', cleanUpPaths);
            const cleanupResult = await this.cleanUpGeneratedFiles(cleanUpPaths);
            this.logActivity("DocumentGenerator", "Cleanup completed", { cleanupResult });
            this?.emit("documentComplete", { id, bucketPath, pdfFilePath, fileName: `${fileNameWithNoExtention}.pdf` });
            return {
                url: docUrl,
            }
        }
        else {
            console.error("❌ PDF file creation failed, no PDF found after Creation.");
            this.logActivity("DocumentGenerator", `PDF file creation failed, no PDF found after Creation`, { id, pdfFilePath });
            this?.emit("error", { error: "PDF file creation failed", pdfFilePath });
            this?.emit('statusUpdate', {
                id,
                isError: true,
                status: `PDF file creation failed, no PDF found after Creation.`,
            });
        }
    }

    // doc.js
    async generateSections(params) {
        try {

            if (this.isDebug) {
                console.log(shortCircuitData["expandedSections"], "is the short circuited expanded sections data");
                return shortCircuitData["expandedSections"] || [];
            }
            const { pages, completeGoal } = params;
            const expandedSections = [];
            let processed = 0;

            this.onLoadingStatus?.('info', `Starting section generation with ${pages} pages`);
            this.logActivity("DocumentGenerator", `Starting section generation`, { params });

            while (processed < pages) {
                const remaining = pages - processed;
                const batchSize = Math.min(10, remaining);
                this?.emit("sectionGenChunkUpdate", { processed, remaining, batchSize, total: pages });
                let isLastBatch = remaining <= batchSize;

                this.logActivity(
                    "DocumentGenerator",
                    `Processing batch: ${processed + 1}/${pages} with size ${batchSize}`,
                    { completeGoal, remaining, isLastBatch }
                );

                const sections = await this.performSectionExpansion(
                    batchSize,
                    expandedSections,
                    isLastBatch,
                    completeGoal,
                    remaining
                );

                if (!sections || sections.length === 0) break;

                expandedSections.push(...sections);
                processed += sections.length;

                isLastBatch = processed >= pages || sections.length < batchSize;
                this.logActivity("DocumentGenerator", `Batch processed: ${processed}/${pages}`, { currentBatchSize: sections.length, totalProcessed: processed });
            }
            this?.emit("sectionExpansionComplete", { totalSections: expandedSections.length, sections: expandedSections });

            this.logActivity("DocumentGenerator", `All sections expanded: ${expandedSections.length}`, {
                completeGoal,
                totalSections: expandedSections.length
            });

            this.expandedSections = expandedSections;
            console.log("All sections expanded:", expandedSections);
            return expandedSections;
        } catch (err) {
            console.error("Error in generateSections:", err);
            throw err;
        }
    }

    cleanupMemory() {
        try {
            if (this.disposed) return;

            this.logActivity("DocumentGenerator", "Starting cleanup...");

            // Clear arrays and objects
            this.expandedSections = null;
            this.prompt = null;
            this.longerProcessedChatHistory = null;
            this.cotFileData = null;

            // Clear possible temp data
            this.onStatusUpdate = null;
            this.onLoadingStatus = null;
            this.onError = null;

            // Clear collections if exist
            if (this.visualMap && typeof this.visualMap.clear === "function") {
                this.visualMap.clear();
            }
            if (this.searchMap && typeof this.searchMap.clear === "function") {
                this.searchMap.clear();
            }

            // Remove event listeners to avoid EventEmitter leaks
            this.removeAllListeners();

            // Drop file/dir references
            this.__filename = null;
            this.__dirname = null;
            this.projectRoot = null;
            this.filesDir = null;
            this.visualDir = null;

            // If LATEX_PREAMBLE is huge, drop it too
            this.LATEX_PREAMBLE = null;

            // Optional: force GC if run with --expose-gc
            if (global.gc) {
                global.gc();
            }

            this.disposed = true;
            this.logActivity("DocumentGenerator", "Cleanup complete, object ready for GC");
        } catch (err) {
            console.error("[DocumentGenerator] Cleanup failed:", err);
        }
    }


    async generate(params) {
        try {
            const { pages: propPages, dbEntry } = params;
            const pages = Math.min(Math.max(propPages || 1, 1), 200); // Clamp between 1 and 200

            // Step 1: Collect all sections
            if (this.expandedSections && this.expandedSections.length > 0) {
                console.log("Using pre-expanded sections.");
            }
            else {
                const expandedSections = await this.generateSections(params);
                this.expandedSections = expandedSections;
            }

            if (!this.expandedSections || this.expandedSections.length === 0) {
                return { error: "No sections generated." };
            }

            // Step 2: Build doc (fireNForget or await)
            const docPromise = this.generateDocumentCore(dbEntry, this.expandedSections, params);
            const url = this.options?.fireNForget ? (docPromise && null) : await docPromise;

            const fileUrl = getGeneratedDocumentUrl(url || "");

            this?.emit("file", { url: fileUrl });
            this.onLoadingStatus?.('info', `Document Planning Done, Generating Document.`);

            return {
                success: true,
                documentId: dbEntry,
                pages,
                sections: this.expandedSections,
                url: fileUrl,
                status: this.options?.fireNForget
                    ? "Document generation started (fire-and-forget)."
                    : "Document generation complete."
            };
        } catch (error) {
            console.error("Error in DocumentGenerator.generate:", error);
            this.onError?.({
                message: "Document creation failed",
                isBreakage: true,
            });
            this?.emit("error", { error: "Document creation failed", message: error.message });
            return { error: "Document creation failed", message: error.message };
        }
    }

}
