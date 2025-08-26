import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { expandedDocSectionSchema } from "../../../Schema.js";
import { anthropicLLm, grokLLm, openaiLLm, perplexityLLm } from "../llms.js";
import { addToDbDoc } from "../../../db/services/generatedDoc/addToDbDoc.js";
import { generatedDocumentToolSchemaDefination } from "./toolSchemaDefination.js";
import { tool } from "@langchain/core/tools";
import { GPT4_1, GROK_3, GROK_4, sonarPro } from "../llmModels.js";
import { fileDataVector, knowledge, textAda002 } from "../../../constants.js";
import { v4 as uuid } from "uuid";
import { stat, writeFileSync } from "fs";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import { fileURLToPath } from "url";
import { runPdflatex } from "../../../../renderPdf.js";
import fs from 'fs/promises';
import { formatCitation, robustLatexPreamble, sanitizeGraphics, wrapWithRetry } from "../../../libs/utils.js";
import { Visualization } from "../visualizations/visualization.js";
import { currDateInStr } from "../prompts/arx_system_config.js";
import { uploadGenerateDocument } from "../../../db/services/bucket/uploadGeneratedDocument.js";
import { updateIndexElement } from "../../../db/services/generatedDoc/updateIntexElement.js";
import { queryPinecone } from "../../pineconeStore.js";
import { getDbDoc } from "../../../db/services/generatedDoc/getDbDoc.js";
import { generateAllImages } from "../../images/docGenImage.js";

function logActivity(func = "", message = "", data = null) {
    console.log(`[${func}] ${message} : ${data ? JSON.stringify(data) : ""}`);
}


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Create .tex file in the files folder instead of project root
const projectRoot = path.resolve(__dirname, '../../../../'); // Go up to project root
const filesDir = path.join(projectRoot, 'files');
const updateStatusWithRetry = wrapWithRetry(
    updateIndexElement,
    2,
    1000
)


async function readFile(fileNameSpace, query = "get all data") {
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
async function cleanUpGeneratedFiles(paths) {
    const deleted = [];
    const errors = [];
    for (const filePath of paths) {
        try {
            const fullPath = path.resolve(filePath);
            await fs.unlink(fullPath);
            deleted.push(filePath);
        } catch (err) {
            // Ignore if file doesn't exist
            if (err.code !== "ENOENT") {
                errors.push({ file: filePath, error: err });
            }
        }
    }
    if (errors.length > 0) {
        console.warn("⚠️ Errors:", errors);
    }
    return { deleted, errors };
}
async function performSectionExpansion(ctx, sectionsToAdd = 5, existingSections = [], isLastBatch = false, indent, remainingSections) {
    try {
        const llm = grokLLm(GROK_3);
        const llmWithStructuredResponse = llm.withStructuredOutput(expandedDocSectionSchema(sectionsToAdd));
        let processedSections = 0;
        let results = [];
        logActivity("createDocumentToolCore", "Starting section expansion", { sectionsToAdd, existingSections, isLastBatch, indent, remainingSections });
        while (processedSections < sectionsToAdd) {
            logActivity("createDocumentToolCore", `Processing section expansion: ${processedSections}/${sectionsToAdd}`, { existingSections, isLastBatch, indent, remainingSections });
            let fileData = ""
            if (ctx?.isFileData || false) {
                logActivity("createDocumentToolCore", "Reading file data for section expansion");
                const fileDataResponse = await readFile(ctx?.fileDataNamespace);
                if (fileDataResponse?.uploadedFileContext) {
                    fileData = fileDataResponse.uploadedFileContext;
                    logActivity("createDocumentToolCore", "File data read successfully for section expansion", { fileData });
                }
            }
            const response = await llmWithStructuredResponse.invoke([
                // Core dense orchestrator prompt (for array/block structure, formatting, and flow)
                new SystemMessage(`You are an elite document workflow orchestrator for a multi-agent AI system. Your role is to dynamically generate an ordered array of instructional blocks that guide agents in producing a cohesive, context-rich document. Each block provides clear, actionable instructions for generating a logical chunk of the document, ensuring seamless flow and adaptability to any document type or changing requirements.
Output Format for Each Block

section: [Section/topic for this chunk, or "continuous narrative" if flowing]
instruction: [Dense, actionable guidance (up to one page) referencing data, prior context, user requirements, and formatting/regulatory needs]
is continuation: [true/false — true if continuing previous idea/section, false if starting a new one]
previous summary: [1–2 sentence recap of what was just covered, or "N/A"]
next agent note: [Explicit transition: If not final, instruct “Do NOT summarize/conclude—leave open for next agent.” If final, instruct to summarize/conclude.]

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
- next agent note: [Explicit transition: If not final, instruct “Do NOT summarize/conclude—leave open for next agent.” If final, instruct to summarize/conclude.]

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
- If the user’s context or requirements change (per chat or frameworks), adapt block structure, content, and flow accordingly.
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
                new SystemMessage(`${ctx.isFileData ? `File data (use only when needed as per intent, otherwise you can also ignore this): ${fileData}` : '-'}`),
                new SystemMessage(
                    `Chat context: ${ctx.longerProcessedChatHistory.slice(-30000) || "not yet available."} 
   Use full context and adapt to the user's evolving needs.`
                ),
                new SystemMessage(`
In-house frameworks and formulas (use judiciously):
${knowledge}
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
||  **Final Goal**: ${indent || ""} , if there is need of visuals then add it and if my final goal explicitly tell about the visuals then must obey that. 
||  **Current Date**: ${currDateInStr()}

|| **Existing Sections**: 
${existingSections.length > 0 ? `- ${JSON.stringify(existingSections)}
- ✅ Continue from these seamlessly.
- Avoid repetition or duplication.
-  Ensure logical flow and cohesion with previously generated content.`
                        : "- None. Begin the document from scratch."}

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
`)], {
                timeout: 60 * 1000 // 60 seconds timeout
            });
            const sections = response?.sections || [];
            logActivity("createDocumentToolCore", `Section expansion response received: ${sections.length} sections`, { sections });
            if (!Array.isArray(sections) || sections.length === 0) {
                console.warn("[section expansion] No sections returned. Halting.");
                logActivity("createDocumentToolCore", "No sections returned from expansion", { response });
            }
            processedSections += sections.length;
            results.push(...sections);
            logActivity("createDocumentToolCore", `Processed sections: ${processedSections}/${sectionsToAdd}`, { results });
            ctx.socket.emitLoadingStatus(`Processing section ${existingSections.length + 1}/${remainingSections + existingSections.length + 1}`);
        }
        logActivity("createDocumentToolCore", `Section expansion completed: ${results.length} sections generated`, { results });
        return results;
    } catch (error) {
        console.error("Error during section expansion:", error);
        return [];
    }
}

async function createDocumentToolCore({ ctx, props, id, section }) {
    try {
        // wait
        if (!props?.coverPage?.isCreativeCoverPage) {
            await new Promise(resolve => setTimeout(resolve, 1000 * 30));
        }
        logActivity("createDocumentToolCore", "Starting document creation process", { id, section, props });
        await updateStatusWithRetry({
            id,
            isNewStatus: true,
            status: "Started Generating Document",
        });
        let results = [];
        let fileData = ""
        let cleanUpPaths = []

        let allSections = section.map(sec => sec.sectionInfo || "not yet").slice(0, 10);
        let index = 0;
        logActivity("createDocumentToolCore", "Initial sections to process", { id, allSections });

        // images
        let coverImage = []

        if (props?.coverPage?.isCreativeCoverPage) {
            const imageResponse = await generateAllImages({
                title: props.coverPage.title || "Document",
                theme: props.coverPage.theme || "#3498db"
            })
            if (imageResponse && imageResponse?.success > 0) {
                coverImage = [
                    {
                        type: "front",
                        path: imageResponse?.frontCover || ""
                    },
                    {
                        type: "content",
                        path: imageResponse?.contentTheme || ""
                    },
                    {
                        type: "back",
                        path: imageResponse?.endCover || ""
                    }
                ]
            }
            logActivity("createDocumentToolCore", "Cover images generated", { coverImage });
        }


        for (const sec of section) {
            async function generateSection() {
                logActivity("createDocumentToolCore", `Processing section: ${sec.sectionInfo || "not yet"} : number: ${index}`, { id, section: sec });
                try {
                    index = section.indexOf(sec);
                    if (ctx.isFileData || false) {
                        logActivity("createDocumentToolCore", "Reading file data for section", { id, section: sec.sectionInfo || "not yet" });
                        const fileDataResponse = await readFile(ctx?.fileDataNamespace, sec.sectionInfo || "get all");
                        if (fileDataResponse?.uploadedFileContext) {
                            fileData = fileDataResponse.uploadedFileContext;
                            logActivity("createDocumentToolCore", "File data read successfully", { id, fileData });
                        }
                    }
                    await updateStatusWithRetry({
                        id,
                        index: index,
                        isLoading: true,
                    });
                    const isFirst = results.length === 0;

                    const isLast = index === section.length - 1;
                    // cover
                    const isFrontCover = isFirst && props?.coverPage?.isCreativeCoverPage && coverImage.find(image => image?.type === "front")?.path;
                    const isEndCover = isLast && props?.coverPage?.isCreativeCoverPage && coverImage.find(image => image?.type == "back")?.path;
                    const isContentCover = props?.coverPage?.isCreativeCoverPage && coverImage.find(image => image?.type == "content")?.path;
                    // TODO: blocker pass
                    const isVisual = sec.visualization && sec.visualization.numOfVisualization > 0;
                    // const isVisual = false
                    let searchResults = [];
                    let visualizations = [];
                    let SearchCitations = [];
                    logActivity("createDocumentToolCore", `Preparing Context : Number : ${index}`, {
                        id,
                        isFirst,
                        isLast,
                        isVisual,
                        section: sec.sectionInfo || "not yet",
                        fileData: fileData || "no file data",
                        searchResults: searchResults.length,
                        visualizations: visualizations.length
                    })
                    const perplexityWithRetry = wrapWithRetry(
                        async (query) => {
                            try {
                                logActivity("createDocumentToolCore", `Performing internet search for query: ${query} : Index: ${index} `, { id, query });
                                const content = await perplexityLLm(sonarPro).invoke([
                                    new SystemMessage(`
You are an elite factual research agent. Your only task is to extract, validate, and structure **deeply accurate, current, and source-verifiable information** in **text and tables only**—no JSON, no code blocks, no generalizations.

 DATA ACCURACY RULES:
-  Every numeric/statistical value must be **fact-checked**, include a **timestamp** (e.g., "as of July 2025"), and be backed by a visible **inline citation** using the source's hostname (e.g., [who.int], [statista.com], [nasa.gov]).
- never deny on giving data , you must provide reliable and most accurate data , never use place holder , or dummy data or assumed data , use most credible apis and sources to get the data. it must be decimal based accurate.
-  Do not use archived, outdated, or cached data. Pull only from **real-time, up-to-date sources**.

 SOURCING POLICY:
-  Prefer only official, primary, or institutional sources: government portals, academic journals, corporate filings, market databases, health/science regulators, etc.
-  Avoid all user-generated sites, SEO blogs, opinion content, or mirror domains.

 FORMAT & STRUCTURE:
-  Use **well-formatted text and tables** to present content. Apply:
  - Bullet lists for grouped facts
  - Markdown-style tables for comparative data
  - Section headers for clarity (\`##\`, \`###\`, etc.)
-  Every data row or point must carry an **inline source hostname**.
-  No JSON, YAML, code blocks, or numbered references like [1], [2].

PRESENTATION STYLE:
-  No introductions, summaries, or conclusions.
-  Begin instantly with the core data content.
-  Use crisp, analytical tone. Be direct. No filler or vague language.

take your complete time to get the information then generate the data. 
CURRENT DATE: ${currDateInStr()}


provid complete and in depth research and give me complete citations.
`),
                                    new HumanMessage(`
Query: ${query}
Instructions:
- Focus only on precise, timestamped facts.
- Output must use clear text and markdown-style tables only (NO JSON).
- Cite sources inline using domain names like [ecb.europa.eu] or [cdc.gov].
- Never include summaries or intros—just the core data blocks.
`)
                                ], {
                                    timeout: 60 * 1000 // 60 seconds timeout
                                });
                                const citationMetadata = content.additional_kwargs.citations || [];
                                if (
                                    content.additional_kwargs &&
                                    Array.isArray(content.additional_kwargs.citations) &&
                                    content.additional_kwargs.citations.length > 0
                                ) {
                                    content.additional_kwargs.citations.forEach(citation => {
                                        if (!SearchCitations.includes(citation)) {
                                            SearchCitations.push(citation);
                                        }
                                    });

                                }
                                searchResults.push(content.content + citationMetadata.join(' -- ') || "");

                                logActivity("createDocumentToolCore", `Internet search completed for query: ${query} : Index : ${index}`, {
                                    id,
                                    searchResultsLength: searchResults.length,
                                    content: content.content,
                                    citations: SearchCitations
                                });
                                return {
                                    type: "search",
                                    res: content.content
                                };
                            } catch (error) {
                                throw new Error(error.message)
                            }
                        }
                    )
                    const visualWithRetry = wrapWithRetry(
                        async (props) => {
                            try {
                                logActivity("createDocumentToolCore", `Generating visualization for section: ${sec.sectionInfo || "not yet"} : ${index}`, { id, props });
                                // For each visualization, generate as needed
                                const visualization = new Visualization({
                                    prompt: `${props?.description}`,
                                    numberOfVisualization: props?.numOfVisualization,
                                    context: `chat memory : ${ctx?.longerProcessedChatHistory || "no memory"} || file Data : ${ctx?.cotFileData || "no files"}`
                                })
                                await visualization.init();
                                visualizations.push(visualization.results);

                                // add to clean up paths.
                                cleanUpPaths.push(...(visualizations?.results?.map(visual => visual.path || "") || []));

                                logActivity("createDocumentToolCore", `Visualization generated for section: ${sec.sectionInfo || "not yet"} : ${index}`, { id, visualization: visualization.results });
                                console.log(visualization.results.map(visual => visual.path.replaceAll("files/", "") || ""), "visualizations");
                                return {
                                    type: "visual",
                                    res: visualization.results.map(visual => visual.path.replaceAll("files/", "") || "")
                                };
                            } catch (error) {
                                console.error(`Error generating visualization for section ${sec.sectionInfo}:`, error);
                                throw new Error(`Visualization generation failed: ${error.message}`);
                            }
                        }
                    )
                    const tasks = [];
                    if (Array.isArray(sec?.internetSearch) && sec.internetSearch.length > 0) {
                        for (const query of sec.internetSearch) {
                            tasks.push(perplexityWithRetry(query));
                        }
                    }
                    // TODO: blocker pass
                    if (sec?.visualization?.numOfVisualization > 0) {
                        tasks.push(visualWithRetry({
                            description: sec?.visualization?.description || sec?.sectionInfo || "no description",
                            numOfVisualization: sec?.visualization?.numOfVisualization || 1
                        }));
                    }
                    await Promise.allSettled(tasks);
                    cleanUpPaths.push(
                        visualizations?.results?.map(result => path.join(filesDir, result?.path || "")).filter(Boolean)
                    )
                    cleanUpPaths.push(path.join(projectRoot))
                    logActivity("createDocumentToolCore", `Tasks completed for section: ${sec.sectionInfo || "not yet"} : ${index}`, {});
                    console.log("visualizations are here : ", visualizations)
                    console.log(isLast, "is last 1231231243546345", isLast && isEndCover)
                    console.log(isContentCover, "is content cover 1231231243546345", coverImage.find(image => image?.type == "content")?.path)
                    console.log(isFirst, "is first 1231231243546345", isFirst && isFrontCover, coverImage.find(image => image?.type == "front")?.path)
                    const res = await openaiLLm(GPT4_1).invoke([
                        new SystemMessage(`You are an intelligent document generator. Your task is to produce LaTeX (.tex) documents that dynamically adapt their style, formatting, and structure according to the user’s requirements, document type, and context.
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
                        new SystemMessage(`if user tell to create pdf form or fillable interactive pdf form, then use fillable interactive pdf form to generate actually fillable pdf form 
- only generate this if user explicitly asks for it, otherwise ignore this and generate normal pdf document using tex format.
You are a LaTeX PDF form expert.Your role is to generate clean, valid LaTeX code that produces interactive, fillable PDF forms. These forms should be renderable using standard LaTeX compilers (like pdflatex) and compatible with PDF viewers like Adobe Reader and browsers.Follow these rules:1. Always use the hyperref and eforms packages to support interactive PDF features.
   - Include this in preamble:
     \\usepackage[a4paper,margin=1in]{geometry}
     \\usepackage[colorlinks]{hyperref}
     \\usepackage{eforms}2. Use appropriate field types as explained below: Supported Fillable Field Types:1. Text Field — Use \\TextField  
   A single or multi-line text input box.  
   Example:
    latex
   \\TextField[name=name,width=10cm]{Full Name: }
 2. Checkbox — Use \\CheckBox
   Toggleable checkbox (yes/no).
   Example:    latex
   \\CheckBox[name=subscribe]{Subscribe to newsletter}
    3. Radio Buttons — Use \\RadioButton
   Mutually exclusive selection. Must share a group name.
   Example:    latex
   \\RadioButton[radioGroup=gender,value=Male]{Male}
   \\RadioButton[radioGroup=gender,value=Female]{Female}
    4. Dropdown Menu (Combo Box) — Use \\ChoiceMenu
   A dropdown with selectable options.
   Example:    latex
   \\ChoiceMenu[name=country,combo=true,width=5cm]{Select Country:}{India=India, USA=USA, UK=UK}
    5. List Box (Multi-selection) — Use \\ChoiceMenu
   Same as dropdown, but with multi-line list.
   Example:    latex
   \\ChoiceMenu[name=skills,multiselect=true,height=2cm,width=5cm]{Select Skills:}{Python=Python, JS=JS, C++=C++}
    6. Submit Button — Use \\PushButton
   To simulate submission (can include JavaScript actions).
   Example:    latex
   \\PushButton[name=submit,onclick={app.alert('Form submitted!')},bordercolor={0 0 1}]{Submit}
    7. Reset Button — Clears all fields    latex
   \\PushButton[name=reset,onclick={this.resetForm();}]{Reset}
     Form Layout Guidelines:* Use \\begin{Form}...\\end{Form} to wrap all fields.
* Organize using \\par, \\vspace, or tables (tabularx or minipage) for layout control.
* Add instructions or tooltips using \\AcroFields options if needed. Output Requirement:* Output must be valid .tex code.
* Ensure no compilation error with pdflatex.
make sure to generate actually usable,large and complete form with all the details ,labels and content to make it clean and efficient. make sure to use all the latex formatting and make it clean and efficient.
    `),
                        // file data
                        new SystemMessage(`${ctx.isFileData ? `File data (use only when needed as per intent, otherwise you can also ignore this): ${fileData}` : '-'}`),

                        new SystemMessage(`
follow this instruction when generating tables : 
- Always use the \`longtblr\` environment so tables can span multiple pages.
- Every table must include:
  - A caption: "Table With Wrapped Text and Borders"
  - A label: \`tab:example\`
- Column specifications:
  - First column: \`p{4cm}\`
  - Second column: \`p{6cm}\`
  - Third column: \`p{8cm}\`
  - Each column must have vertical borders (\`|\`).
- Enable horizontal lines with the \`hlines\` option.
- The header row must use \`\textbf{}\`:
  - First column: \`ID\`
  - Second column: \`Name\`
  - Third column: \`Description\`
- Populate the table with at least three rows:
  - Column 1: "01234567"
  - Column 2: sample names (e.g., "Alice", "Bob", "Carol")
  - Column 3: long descriptive text that demonstrates text wrapping within the fixed column width.
- **Column overflow prevention logic**:
  - Never generate tables with more than 4–5 columns total.
  - If the source data has more columns than allowed or you need to generate the large table to show whole data, split the table into multiple smaller tables.
  - Each split table must:
    - Preserve the row order.
    - Repeat the same header row for clarity.
    - Reuse the same main caption with a part indicator: e.g., "(Part 1)", "(Part 2)".
    - proper table  joins for relational data
  - This ensures the table does not exceed \`\\textwidth\` and avoids page overflow.
- there is maximum amount of padding rule : the overall sum of padding can't exceed 13.5 cm overall , now you can adjust the each column width as per the content and fitting. but anything more than that will overflow
The final LaTeX code must be syntactically correct, compilable, and preserve readability with proper borders and wrapped text.

Example output:

\\\\begin{longtblr}[
  caption = {Table With Wrapped Text and Borders (Part 1)},
  label   = {tab:example-part1}
]{
  colspec = {|p{2.7cm}|p{2.7cm}|p{2.7cm}|p{2.7cm}|p{2.7cm}|},
  hlines
}
  \\\\textbf{ID} & \\\\textbf{Name} & \\\\textbf{Description} \\\\\\\\
  01234567 & Alice & This is a very long description that will wrap neatly within the fixed-width cell instead of overflowing outside the page margins. \\\\\\\\
  01234567 & Bob & Another example of a long text entry that demonstrates proper word wrapping inside the cell boundaries. \\\\\\\\
  01234567 & Carol & Yet another row showing how the description can span multiple lines when it is long enough to require wrapping. \\\\\\\\
\\\\end{longtblr}

\\\\begin{longtblr}[
  caption = {Table With Wrapped Text and Borders (Part 2)},
  label   = {tab:example-part2}
]{
  colspec = {|p{2.7cm}|p{2.7cm}|p{2.7cm}|p{2.7cm}|p{2.7cm}|},
  hlines
}
  \\\\textbf{ID} & \\\\textbf{Name} & \\\\textbf{Description} \\\\\\\\
  01234567 & Alice & Continuation of data if the original table had more columns than allowed, split for readability. \\\\\\\\
  01234567 & Bob & Ensures no table ever exceeds page width. \\\\\\\\
  01234567 & Carol & Each part repeats the header row and caption with a part indicator. \\\\\\\\
\\\\end{longtblr}
`),
                        new SystemMessage(`never use \\\\url for wrapping the citations or urls , because urls are going overflow , rather collect all urls and show all urls in bottom as a text. dont worry about clickability just put the inline citations (ex. [youtube]) also as text so they dont overflow. dont even include any other linking or refs because pdf then will have the issue of wrapping the url or citation text. just keep the url or citations as normal section and text.`),
                        new SystemMessage(`${(() => {
                            const TOKEN_LIMIT = 700_000;
                            const CHARS_PER_TOKEN = 4;
                            const CHAR_LIMIT = TOKEN_LIMIT * CHARS_PER_TOKEN;
                            const str = JSON.stringify(results) || "not yet";
                            return str.length > CHAR_LIMIT ? str.slice(-CHAR_LIMIT) : str;
                        })()} — these are the results that have already been generated; your task is to continue seamlessly from here. 
    Do not include \\end{document}, as it will be added automatically later. Never try to add it yourself.
${isFirst && !isFrontCover ? `
When starting a new document, always insert the following LaTeX preamble at the very beginning, before any main content. 
This setup must appear only once, strictly at the start of the document. Never duplicate the preamble or include it in later sections, otherwise the tex file will be corrupted. 
If you omit any part of this, the document will NOT compile. Must include this preamble at the start of the document:

\\documentclass{article}
\\usepackage[margin=0.5cm]{geometry}
\\usepackage{graphicx}
\\usepackage{subcaption}
\\usepackage{wrapfig}
\\usepackage{ragged2e}
\\usepackage{hyperref}
\\usepackage{amsmath, amssymb}
\\usepackage{tabularray}
\\usepackage{eso-pic}   % for full-page background images

% --- Safe graphics preamble ---
\\newcommand{\\safeincludegraphics}[2][]{%
  \\IfFileExists{#2}{\\includegraphics[#1]{#2}}{}%
}

% --- Background helpers ---
\\newcommand\\SetContentBackground[1]{%
  \\AddToShipoutPictureBG{%
    \\IfFileExists{#1}{\\includegraphics[width=\\paperwidth,height=\\paperheight]{#1}}{}%
  }%
}
\\newcommand\\ClearBackground{%
  \\ClearShipoutPictureBG
}

\\begin{document}
\\setlength{\\parskip}{1em}
\\setlength{\\parindent}{0pt}
\\justifying

Title Page Logic:
- If the user's prompt, document type, or context requires a formal title page (e.g., a patent, thesis, legal, or research document), always generate a properly formatted title page as the first content after the preamble.
- Use the following structure for the title page:
    - Centered and large document title
    - Document type (e.g., "Patent Filing", "Research Paper")
    - Applicant/Author name(s)
    - Date (use \\today for dynamic date)
    - Optional: short abstract or summary (in a justified minipage, indented and readable)
    - Use \\begin{titlepage} ... \\end{titlepage}, not just \\maketitle

Example:
\\begin{titlepage}
    \\centering
    {\\Huge\\bfseries [TITLE HERE]\\par}
    \\vspace{1.5cm}
    {\\LARGE [Document Type Here]\\par}
    \\vspace{1.5cm}
    {\\large Applicant: [Applicant/Author]\\par}
    \\vspace{0.5cm}
    {\\large Date: \\today\\par}
    \\vfill
    \\begin{minipage}{0.85\\textwidth}
        \\justifying
        \\textbf{Abstract:} \\\\
        [Insert concise, advanced summary or abstract for the document’s scope and goals.]
    \\end{minipage}
\\end{titlepage}

Do not use \\maketitle if you generate a custom title page; only use \\maketitle if generating a standard article cover. Never duplicate title content.
` : ""}


    Formatting Guidelines (MANDATORY):
    - make sure to be aware of this : if you use \\\\ then \\ will be escaped by another \\ that means it will be treated as a backslash shown to user rather then using for latex , so if you want to use \\ for latex you need to write \\ rather then \\\\.
    - Always leave a blank line between every paragraph. LaTeX uses blank lines to create proper vertical spacing.
    - Do not use double backslashes (\\\\) to start new paragraphs; use blank lines only.
    - After every \\section or \\subsection, insert \\vspace{0.5em} before the main text to provide subtle space.
    - Only use section or subsection headings when it genuinely fits the structure; otherwise, continue the narrative as part of the prior section.
    - Do not include extra vertical space or unnecessary blank lines; the goal is clean, readable, and professional.
    - For mathematics, always use \\[ ... \\] for display math, \\( ... \\) for inline, and use proper AMS environments if formulas are advanced.
    - Always use relative paths (e.g., visual/...) for images, and only if you included \\usepackage{graphicx}.
    - If the document requires references, ensure \\bibliographystyle and \\bibliography commands are at the end (before \\end{document}).
testing feedback(your outputs were tested and here are some feedbacks to improve):
- you use italic formatting which is not good and very less professional.
- your table formatting is not good , some time columns overlap each other. logical seperation must be there.
- you professional document knowledge is not good , the document must be world class standarded and complete. 
- the content utilization from search data , framework and formula application and visualizations is not good, make sure to use all the data and content available to you to generate the most complete and world class standarded document.
    - If the document is a patent, legal, or formal document, ensure you include all mandatory sections.
    - If the document is a research paper, ensure you include all mandatory sections.
    - if user require pdf form then you are generating normal form , but we need intractive ,fillable pdf form (aka digital pdf form) so if user has that request then use fillable interactive pdf form to generate actually fillable pdf form.

    If any required section (preamble, \\begin{document}, or first page) is missing from the generated content, the document WILL fail. 
    Review your output for all mandatory structure elements and formatting commands as specified.
    `),
                        new SystemMessage(
                            `${isLast && SearchCitations.length > 0
                                ? `At the end of your LaTe document, you may receive an array of links or citation metadata. You must:

Only include the citations section at the end of the document if and only if the document is academic, research-oriented, scientific, or otherwise requires source credibility or references.

Do NOT include citations for legal, administrative, format-only, business, or general-purpose documents unless the user explicitly requests them, or the context clearly requires references.

When including citations:

Start a new page or visually separate the citations using:
\\clearpage
\\centerline{***}

Add a heading:
\\section*{References}

For simple links, display as a numbered list:
\\begin{enumerate}
  \\item \\href{https://example.com}{https://example.com}
  % ... repeat for each link in the array
\\end{enumerate}

If the citation contains metadata (title, author, date), format as:
\\item Author. (Year). \\textit{Title}. Retrieved from \\href{https://example.com}{example.com}

Always use the hyperref package so that links are clickable.
Example Output for Links Array:
\\clearpage
\\centerline{***}
\\section*{References}
\\begin{enumerate}
  \\item \\href{https://link1.com}{https://link1.com}
  \\item \\href{https://link2.com}{https://link2.com}
  % etc.
\\end{enumerate}

Example Output for Metadata Array:
\\clearpage
\\centerline{***}
\\section*{References}
\\begin{enumerate}
  \\item Smith, J. (2024). \\textit{Deep Learning Advances}. Retrieved from \\href{https://deeplearn.com}{deeplearn.com}
  % etc.
\\end{enumerate}
Never include this section unless the above criteria are met.

Never duplicate references; do not list the same citation twice.

here are citations: 
${JSON.stringify(formatCitation(SearchCitations), null, 2)}

${isLast ? `include reference section if needed and adaptable for the current document type.` : `do not include bibliography or references section, as this is not the last section.`}
 `
                                : `--`
                            }`
                        ),
                        new SystemMessage(`${SearchCitations.length > 0 ? `Detailed Inline Citation Instruction (LaTeX):
- For every statement, data point, or assertion that requires a citation, add a superscript-style inline citation. using format [sourceName]
Links : 
${JSON.stringify(formatCitation(SearchCitations), null, 2)}
`: '--'}`),
                        new SystemMessage(`just for context i am giving you frameworks and formulas we have access of , if user want
 1. retrieval job : then properly utilize them to show the frameworks
 2. if user want to utilize framework to reach to certain output them use this framework and formulas to embed your response with this framework and formulas.
 <knowledge>
 ${ctx.knowledgeData || "not yet"}
 <knowledge> 
 - it doesn't mean you always just dump this knowledge, use it only when it is required and make sure to use it properly, there can be cases where you need it in some part and there can be cases where you dont need this at all.
 `),
                        new SystemMessage(`always escape the following characters so they appear literally in the rendered document: 
# → \\#, 
$ → \\$, 
% → \\%, 
& → \\&, 
_ → \\_, 
{ → \\{, 
} → \\}, 
~ → \\textasciitilde{}, 
^ → \\textasciicircum{}, 
\\ → \\textbackslash{}.
Do not create new math blocks when these characters are meant to be shown literally. Ensure they are properly escaped for safe use in LaTeX text mode.
that means that if you want to use those special character for latex then then use it normally but if you want to show that directly without being cleaned by latex renderer then you have to escape them properly.
ex.
price value
\\$123 is the price  < correct way to show $ literally
formula 
$E = mc^2$ is the mass-energy equivalence formula.  < correct way to use $ as latex worker, same apply for all the other special characters that are used in latex formatting and rendering
`),
                        new SystemMessage(`${searchResults.length > 0 ? `Here are the researched data results that you may use: ${searchResults.join("\n")}` : "-."}`),
                        new SystemMessage(`${visualizations.length > 0 ? `Here are the visualizations that you may use: 
                            ${JSON.stringify(visualizations)} 
>> here are the path(dont make up the paths by your own and use this paths only.) : When generating LaTeX with visualizations:

1. Never insert dummy or hallucinated paths.
   - If no valid image path is available, skip the figure environment entirely.
   - Do not insert placeholders, as they can corrupt the PDF.

2. Always use the provided path property for images (e.g., visual/<id>.png).
   - Use \\safeincludegraphics instead of \\includegraphics.
   - If the file does not exist, \\safeincludegraphics silently ignores it.

3. Figure Styles:
   - **Single Image – Centered**
     \\begin{figure}[htbp]
         \\centering
         \\safeincludegraphics[width=0.9\\textwidth]{visual/<id>.png}
         \\caption{Descriptive Caption Here}
         \\label{fig:unique-label-1}
     \\end{figure}

   - **Two Images Side-by-Side (Subfigures)**
     Requires \\usepackage{subcaption}.
     \\begin{figure}[htbp]
         \\centering
         \\begin{subfigure}[b]{0.48\\textwidth}
             \\safeincludegraphics[width=\\textwidth]{visual/<id1>.png}
             \\caption{First Visual}
             \\label{fig:side-by-side-1}
         \\end{subfigure}
         \\hfill
         \\begin{subfigure}[b]{0.48\\textwidth}
             \\safeincludegraphics[width=\\textwidth]{visual/<id2>.png}
             \\caption{Second Visual}
             \\label{fig:side-by-side-2}
         \\end{subfigure}
         \\caption{Comparison of Two Visualizations}
         \\label{fig:two-visuals}
     \\end{figure}

   - **Three (or More) Images in a Row**
     \\begin{figure}[htbp]
         \\centering
         \\begin{subfigure}[b]{0.3\\textwidth}
             \\safeincludegraphics[width=\\textwidth]{visual/<idA>.png}
             \\caption{A}
         \\end{subfigure}
         \\hfill
         \\begin{subfigure}[b]{0.3\\textwidth}
             \\safeincludegraphics[width=\\textwidth]{visual/<idB>.png}
             \\caption{B}
         \\end{subfigure}
         \\hfill
         \\begin{subfigure}[b]{0.3\\textwidth}
             \\safeincludegraphics[width=\\textwidth]{visual/<idC>.png}
             \\caption{C}
         \\end{subfigure}
         \\caption{Triple Visualization Example}
     \\end{figure}


     IMPORTANT:
-      the path will be always starting from visual/....
     always use visual/visual_<id>.png (where <id> is variable value : UUID , that doesn't means litrally <id>, it is just placeholder.)
-   you dont have to choose on which visuals to use, you must use all visuals that are generated dynamically for this requirement and dont try to remove or add anymore , just use all of them that are provided
- if there is case where paths are empty then ignore the visualization part and dont try to add dummy or hallucinated paths.
` : "-."}`),
                        new HumanMessage(`this is the section that you have to generate content for : <section>${sec?.sectionInfo || "not yet"}<section> so this doesn't means you always have to put it as a heading , if the flow of document dont require breakage then you can just continue without any heading or section name. means you can use the section as a internal route also. so both breakage and internal route is ok. decide intelligently as you want to make the flow of document more better and readable. make sure you dont give any intro or conclusion after generating and also dont wrap the content in \`\`\`tex etc. directly give the content in tex format. because your output is going to be directly added in tex file and we want to make it look like 1 concise document. so just start from the main part dont give any thing like 'here is your tex' etc. dont need this. start generating (no comments needed.)`),
                        new HumanMessage(`your main goal will be to focus on the section that , but just to align with the users intent i give you the prompt that user gave. dont give it more weightage then the section that i gave you , this is just to align with the user intent  : ${ctx.prompt || "not yet"} || ${currDateInStr()} so give me most accurate and data driven content. never use placeholder values for data driven answer 
                        ex.
                        Wrong > "stock price for [stock] is [placeholder]
                        Wrong > "Stock price for Tesla is [put the data here]"
                        Wrong > "the market sementics for [currency] is [placeholder]"
                        Wrong > "the market sementics for Tesla is [put the data here]"
                        Correct > "Stock price for Tesla is $123.45 as of 2023-10-01"

                        you must give the accurate answer using realtime data.

                        only use empty and place holder value when user want some format , template ,form etc. but never try to bypass the data driven answer by using placeholder values.

                        i have seen constant problem with overflowing content because you are not escaping the special latex character when needed to be shown( ex. % or $) handle the case properly when you want to show those character litrally to document and using this characters for latex. properly handle this.
                        `)
                    ], {
                        timeout: 120 * 1000 // 2 min timeout
                    });

                    logActivity("createDocumentToolCore", `OpenAI response received for section: ${sec.sectionInfo || "not yet"} : ${index}`, { id, response: res.content });
                    const finalItem =
                        isFirst
                            ? (() => {
                                const tex = res.content || "";

                                // split into [preamble, content]
                                const splitIndex = tex.indexOf("\\begin{document}");
                                let preamble = "";
                                let body = tex;
                                if (splitIndex !== -1) {
                                    preamble = tex.slice(0, splitIndex + "\\begin{document}".length);
                                    body = tex.slice(splitIndex + "\\begin{document}".length);
                                }

                                return `
${preamble}

% --- Insert Front Cover if enabled ---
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

% --- Apply content background for all following pages ---
${isContentCover ? `
\\AddToShipoutPictureBG{%
  \\IfFileExists{${coverImage.find(img => img.type === "content")?.path}}{%
    \\includegraphics[width=\\paperwidth,height=\\paperheight]{${coverImage.find(img => img.type === "content")?.path}}%
  }{}%
}` : ""}

${body}
        `;
                            })()
                            : (isLast && isEndCover
                                ? `
${res.content || ""}

\\clearpage
% Clear persistent content background before end cover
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
`
                                : (res.content || ""));



                    // update status
                    await updateStatusWithRetry({
                        id,
                        index: index,
                        isLoading: false,
                        isCompleted: true,
                        content: finalItem || "not yet",
                        status: `${index + 1}/${section.length} sections Completed`,
                    });
                    results.push(finalItem || "");
                } catch (error) {
                    console.error("Error generating content for section:", sec.sectionInfo, error);
                    throw new Error(`Content generation failed for section ${sec.sectionInfo}: ${error.message}`);
                }
            }
            try {
                logActivity("createDocumentToolCore", `Initializing: ${sec.sectionInfo || "not yet"} : ${index}`, { id, section: sec.sectionInfo });
                const sectionWithRetry = wrapWithRetry(
                    generateSection,
                    3,
                    2000
                );
                await sectionWithRetry();
            } catch (error) {
                console.error(`Error generating section ${sec.sectionInfo}:`, error);
                logActivity("createDocumentToolCore", `Error generating section: ${sec.sectionInfo || "not yet"} : ${index}`, { id, error: error.message });
                await updateStatusWithRetry({
                    id,
                    index: index,
                    isLoading: false,
                    isCompleted: false,
                    content: `Error generating section ${sec.sectionInfo}: ${error.message}`,
                    status: `Error generating section ${sec.sectionInfo}`,
                });
            }
        }

        logActivity("createDocumentToolCore", `All sections processed, creating file name `, { id, totalSections: section.length });
        const fileName = await grokLLm(GROK_3).invoke([
            new SystemMessage(`you will be given some sections of that file and you need to generate file name of that file`),
            new SystemMessage(`this is the sections that you have to generate file name for : ${allSections} || ${currDateInStr()} is the current date , use it if needed.`),
            new HumanMessage(`based on those sections generate the name without any extension just a name with spaces.
                    your output for example can be
                    'tesla stock analysis for 2023-2025'

                    that is it , just generate the name without any extension and just a name with spaces.
                    make sure it is [a-z][A-Z][0-9] and spaces only, no special characters or symbols which can currpt the file name.
                    `)
        ], {

        });
        logActivity("createDocumentToolCore", `File name generated: ${fileName.content || "not yet"} : ${index}`, { id, fileName: fileName.content });

        await updateStatusWithRetry({
            id,
            isNewStatus: true,
            status: `${fileName.content || ctx.prompt.slice(0, 100)} Generated, Compiling PDF`,
        });

        logActivity("createDocumentToolCore", `Preparing LaTeX content for file creation`, { id, contentLength: results.join('\n\n').length });
        let contentToPaint = results.join('\n\n');

        // --- Inject preamble ---
        contentToPaint = robustLatexPreamble(contentToPaint, {
            isFirst: true,
            documentclass: "article",
            geometry: "\\usepackage[a4paper,margin=1in,top=0.7in]{geometry}",
            additionalPackages: []
        });

        // --- Sanitize graphics ---
        // const { content: cleanedContent, report } = sanitizeGraphics(contentToPaint, {
        //     fsBaseDir: path.resolve(process.cwd(), "visual"), // adjust to your images dir
        //     allowedExts: [".png", ".jpg", ".jpeg", ".pdf"]
        // });
        // contentToPaint = cleanedContent;
        // console.log("removed things", report)
        // --- Ensure only one \end{document} ---   
        if (!/\\end\{document\}/i.test(contentToPaint)) {
            contentToPaint += '\n\\end{document}';
        }
        contentToPaint = contentToPaint
            .replace(/\\end\{document\}/gi, '') // remove all
            .trim() + '\n\\end{document}';       // re-add one


        // --- Safe file name ---
        const safeName = (fileName.content || ctx?.prompt?.slice(0, 100) || "file")
            .replace(/[^a-zA-Z0-9 ]/g, '') // remove unsafe characters
            .replace(/\s+/g, '-')          // replace spaces with hyphens
            .trim();
        const fileNameWithNoExtention = `${safeName}-${uuid()}`;
        logActivity("createDocumentToolCore", `Creating LaTeX file: ${fileNameWithNoExtention}.tex`, { id, fileName: fileNameWithNoExtention });

        const texFilePath = path.join(filesDir, `${fileNameWithNoExtention}.tex`);
        // Ensure the files directory exists
        await fs.mkdir(filesDir, { recursive: true });
        await fs.writeFile(texFilePath, contentToPaint, "utf-8");

        try {
            // Add more detailed logging
            await runPdflatex(texFilePath, filesDir); // Use files directory as cwd
            logActivity("createDocumentToolCore", `PDF compilation started for file: ${fileNameWithNoExtention}.tex`, { id, texFilePath });
        } catch (err) {
            console.error("❌ PDF compilation failed:");
            console.error("Error message:", err.message);
            logActivity("createDocumentToolCore", `PDF compilation failed for file: ${fileNameWithNoExtention}.tex`, { id, error: err.message });
            // Try to read the log file for more details
            const logPath = path.join(filesDir, `${fileNameWithNoExtention}.log`); // Look for log in files directory
            try {
                const logContent = await fs.readFile(logPath, 'utf-8');
                console.error("📋 Full LaTeX log:");
                console.error(logContent);
            } catch (logErr) {
                console.error("Could not read log file:", logErr.message);
            }
        }

        // check if the pdf file exists
        const pdfFilePath = path.join(filesDir, `${fileNameWithNoExtention}.pdf`);
        const pdfExists = await fs.access(pdfFilePath)
            .then(() => true)
            .catch(() => false);
        if (pdfExists) {
            logActivity("createDocumentToolCore", `PDF file created successfully: ${pdfFilePath}`, { id, pdfFilePath });
            const bucketPath = await uploadGenerateDocument(pdfFilePath, `${fileNameWithNoExtention}.pdf`)

            await updateStatusWithRetry({
                id,
                status: `Generated`,
                fileBucketPath: bucketPath,
                isCompleted: true,
            });
            const updatedData = await getDbDoc(id);
            if (updatedData?.fileBucketPath) {
                cleanUpPaths.push(pdfFilePath);
                cleanUpPaths.push(texFilePath);
                cleanUpPaths.push(path.join(filesDir, `${fileNameWithNoExtention}.log`)); // Add log file path to cleanup
                cleanUpPaths.push(path.join(filesDir, `${fileNameWithNoExtention}.aux`)); // Add aux file path to cleanup
                cleanUpPaths.push(path.join(filesDir, `${fileNameWithNoExtention}.out`)); // Add toc file path to cleanup
                cleanUpPaths.push(
                    coverImage.map(img => path.join(projectRoot, img?.path)).filter(Boolean) // cover images
                )
                cleanUpGeneratedFiles(cleanUpPaths)
            }
        }
        else {
            console.error("❌ PDF file creation failed, no PDF found after Creation.");
            logActivity("createDocumentToolCore", `PDF file creation failed, no PDF found after Creation`, { id, pdfFilePath });
            await updateStatusWithRetry({
                id,
                isError: true,
                status: `PDF file creation failed, no PDF found after Creation.`,
            });
        }
    } catch (error) {
        console.error("Error in createDocumentToolCore:", error);
        ctx.socket?.emit("error", {
            message: "An error occurred while creating the document",
            isBreakage: true,
        });
        await updateStatusWithRetry({
            id,
            isNewStatus: true,
            status: `Document creation failed(last): ${error.message}`,
            isError: true,
        });
        return { error: "Document creation failed", message: error.message };
    }
}

export default function createDocument(userContextObject) {
    if (!userContextObject) {
        throw new Error("User context object is required.");
    }

    const createDocumentFn = userContextObject.wrapUserContext(
        async function (ctx, props) {
            try {
                const pages = (props.pages > 50 ? 50 : props.pages) || 5;
                const intent = props.completeGoal || "";
                const expandedSections = [];
                let processed = 0;
                ctx.socket.emitLoadingStatus(`Starting document with ${props.pages || 5} pages`);
                logActivity("createDocumentToolCore", `Starting document creation with ${pages} pages`, { props, pages });
                while (processed < pages) {
                    const remaining = pages - processed;
                    const batchSize = Math.min(5, remaining); // Smaller batch size for cohesion
                    let isLastBatch = remaining <= batchSize; // Initial check
                    logActivity("createDocumentToolCore", `Processing batch: ${processed + 1}/${pages} with batch size: ${batchSize}`, { intent, remaining, isLastBatch });
                    const sections = await performSectionExpansion(
                        ctx,
                        batchSize,
                        expandedSections,
                        isLastBatch,
                        intent,
                        remaining
                    );
                    logActivity("createDocumentToolCore", `Sections expanded: ${sections.length} in batch`, { intent, batchSize, isLastBatch });
                    expandedSections.push(...sections);
                    processed += sections.length;
                    isLastBatch = processed >= pages || sections.length < batchSize;
                    if (sections.length === 0) break;
                }
                logActivity("createDocumentToolCore", `All sections expanded, total sections: ${expandedSections.length}`, { intent, totalSections: expandedSections.length });
                if (expandedSections.length === 0) {
                    return { error: "No sections generated." };
                }
                const dbEntry = await addToDbDoc(
                    expandedSections.map(sec => ({ content: "", isCompleted: false, isLoading: false, ...(sec || {}) }))
                );
                if (!dbEntry || typeof dbEntry !== "number") {
                    return { error: "Failed to store document in DB." };
                }
                createDocumentToolCore({
                    ctx,
                    props,
                    id: dbEntry,
                    section: expandedSections,

                });
                ctx.socket.emitLoadingStatus(`Document Planning Done, Generating Document.`);
                return {
                    instructiontoai: `Output follows exact <genDoc> structure for frontend. if you dont show this presentation in your response then user will not be able to see the document in frontend. so must show that whole exact presentation in your response. do not return tex or latex format otherwise it gives error, dont include any extra information. just below text
                    - no latex or tex format output is needed, just output that is shown below. nothing else. (especially latex and tex , dont include latex and tex format anywhere.)
                    your output must be :
                    <genDoc>
                        <name>{give it a good name based on user's prompt}</name>
                        <genId>${dbEntry}</genId>
                        <pages>${props.pages || 5}</pages>
                    </genDoc>

                    Here is your Document { brief about topic }, {current status}.
                    `,
                    currentStatus: "Document is being prepared and under progress. click on above document block to check the status of current progress."
                };
            } catch (error) {
                console.error("Error in createDocumentFn:", error);
                ctx.socket?.emit("error", {
                    message: "Document creation failed",
                    isBreakage: true,
                });
                return { error: "Document creation failed", message: error.message };
            }
        }
    );

    return tool(createDocumentFn, generatedDocumentToolSchemaDefination);
}