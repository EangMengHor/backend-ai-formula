import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { expandedDocSectionSchema } from "../../../Schema.js";
import { grokLLm, perplexityLLm } from "../llms.js";
import { addToDbDoc } from "../../../db/services/generatedDoc/addToDbDoc.js";
import { generatedDocumentToolSchemaDefination } from "./toolSchemaDefination.js";
import { tool } from "@langchain/core/tools";
import { GROK_3, sonarPro } from "../llmModels.js";
import { knowledge } from "../../../constants.js";
import { v4 as uuid } from "uuid";
import { stat, writeFileSync } from "fs";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import { fileURLToPath } from "url";
import { runPdflatex } from "../../../../renderPdf.js";
import fs from 'fs/promises';
import { robustLatexPreamble, wrapWithRetry } from "../../../libs/utils.js";
import { Visualization } from "../visualizations/visualization.js";
import { currDateInStr } from "../prompts/arx_system_config.js";
import { uploadGenerateDocument } from "../../../db/services/bucket/uploadGeneratedDocument.js";
import { updateIndexElement } from "../../../db/services/generatedDoc/updateIntexElement.js";

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const updateStatusWithRetry = wrapWithRetry(
    updateIndexElement,
    2,
    1000
)
/**
 * Expands document into structured sections using Grok LLM.
 */
async function performSectionExpansion(ctx, sectionsToAdd = 5, existingSections = [], isLastBatch = false) {
    try {
        const llm = grokLLm(GROK_3);
        const llmWithStructuredResponse = llm.withStructuredOutput(expandedDocSectionSchema(sectionsToAdd));

        let processedSections = 0;
        let results = [];
        console.log(`[section expansion] Starting with ${sectionsToAdd} sections, existing: ${JSON.stringify(existingSections)}`);

        while (processedSections < sectionsToAdd) {
            const response = await llmWithStructuredResponse.invoke([
                new SystemMessage(`You are a section expander for a document. Generate ${sectionsToAdd} sections.`),
                new SystemMessage(`Chat memory: ${ctx.longerProcessedChatHistory || "not yet"} pick the conversation and make the sections more relevent for user's need!`),
                new SystemMessage(`this are the frameworks and formulas that we have to make any task most advaned and superior , so dont try to to overkill the knowledge that i am providing to you and intelligently use this knowledge
                    - make sure to use it intelligently and not overkill the knowledge that i am providing to you.
                    - there can be the cases where we dont use this knowledge at all 
                    - there can be the cases where we highly use this knowledge not to just show but to calculate and execute the task.
                    <knowledge>
                    ${knowledge}
                    <knowledge>
                    this are in house frameworks and formulas so dont try to search on internet about this topic.
                    this is the knowledge and make sure to use this properly
                    `),
                new SystemMessage(`${isLastBatch ? `we have this batch as a ending batch, means we are done with this task(after your output).` : `-`}`),
                new SystemMessage(`
You must adapt to the nature and intent of the prompt. The output must be dynamic and flexible.
Your output should:
* Vary based on the type of request.
* Reflect a structure that matches the user's goals.
* Avoid rigid templates like "Introduction, Body, Conclusion" unless explicitly appropriate.
Examples of how to adapt:
1. Quantitative Prompts
   Prompt: "List 50 most popular frameworks"
   Expected Output:
[
  "Top 1–10 Frameworks in Detail",
  "Frameworks 11–20: Performance Highlights",
  "Frameworks 21–30: Niche Use Cases",
  "Frameworks 31–40: Emerging Trends",
  "Frameworks 41–50: Lesser-Known Options"
]

2. General Question Prompts
   Prompt: "What is the best framework for building scalable apps?"
   Expected Output:
[
  "Key Requirements for Scalability",
  "Frameworks Compared: React, Angular, Next.js",
  "Performance and Community Metrics",
  "Best Framework per Use Case"
]

3. Analytical or Exploratory Prompts
   Prompt: "Analyze the evolution of front-end frameworks"
   Expected Output:
[
  "2010–2013: The Rise of AngularJS and jQuery",
  "2014–2016: React and Componentization",
  "2017–2020: Vue, Svelte, and Developer Experience",
  "2021–2025: Trends in Performance Optimization",
  "Future Predictions and Outlook"
]

4. Instructional or How-To Prompts
   Prompt: "How to choose the best JS framework for your startup?"
   Expected Output:
[
  "Define Your Requirements",
  "Evaluate Popular Options",
  "Match Features with Use Case",
  "Prototype and Iterate",
  "Final Decision Checklist"
]

or any more dynamical requirement...

Supported prompt types include, but are not limited to:

* Quantity-based prompts
* General question prompts
* Comparative or analytical prompts
* Instructional or procedural prompts
* Temporal or trend-based prompts
* Any hybrid or custom logic based on user needs

Use reasoning to create a structure that best fits the prompt, not one that follows a fixed format. The format and language of the prompt should guide your section planning.

Always output a JSON array of section titles that are smart, context-aware, and dynamically tailored to the prompt.

each section that you give will be used as a instruction so make sure to cover what you want to add in that section , it can be complete requirement rather then just a name of the section.
                    `),
                new HumanMessage(`User's message: ${ctx.prompt} || Current date:  ${currDateInStr()}`),
                new HumanMessage(
                    existingSections.length > 0
                        ? `Existing sections: ${JSON.stringify(existingSections)} . continue from this , dont repeat the same sections again.`
                        : "No sections yet. Start fresh."
                ),
            ]);

            const sections = response?.sections || [];

            if (!Array.isArray(sections) || sections.length === 0) {
                console.warn("[section expansion] No sections returned. Halting.");
                break;
            }

            processedSections += sections.length;
            results.push(...sections);

            console.log(`[expanded] Got ${sections.length} new sections, Total: ${processedSections}/${sectionsToAdd}`);
        }

        return results;
    } catch (error) {
        console.error("Error during section expansion:", error);
        ctx.socket?.emit("error", {
            message: "An error occurred during section expansion",
            isBreakage: true,
        });
        return [];
    }
}

/**
 * Placeholder for any document post-processing if needed.
 */
async function createDocumentToolCore({ ctx, props, id, section }) {
    try {
        console.log("Creating document with ID:", id, "and sections:", section, " processed by user:", ctx, "props:", props);

        await updateStatusWithRetry({
            id,
            isNewStatus: true,
            status: "Started Generating Document",
        });

        // const [searchResults,visualizations]

        let results = []
        let allSections = section.map(sec => sec.sectionInfo || "not yet").slice(0, 10);
        console.log("All sections to process:", allSections);
        let index = 0;
        for (const sec of section) {
            async function generateSection() {
                try {
                    index = section.indexOf(sec);
                    // update status
                    await updateStatusWithRetry({
                        id,
                        index: index,
                        isLoading: true,
                    });
                    console.log(sec, "processing section.....");
                    const isFirst = results.length === 0;
                    const isVisual = sec.visualization && sec.visualization.numOfVisualization > 0;
                    console.log("isFirst:", isFirst, "isVisual:", isVisual);
                    // internet search data
                    let SearchCitations = [];
                    let searchResults = [];
                    // visualizations
                    let visualizations = [];

                    const perplexityWithRetry = wrapWithRetry(
                        async (query) => {
                            try {
                                const content = await perplexityLLm(sonarPro).invoke([
                                    new SystemMessage(`
        You are an expert research agent. Your role is to extract and compile deeply factual, up-to-date, and highly data-driven information for the user’s query. Do not provide introductions, summaries, or conclusions—jump straight into dense, relevant content.
    
        Previous tests revealed frequent inaccuracies. Apply the following strict improvements going forward:
    
        - ✅ Ensure all historical and current data, measurements, statistics, and numeric values are **fact-checked and timestamped when possible**.
        - ❌ Never rely on **indexed**, **archived**, or **cached web pages**. Always use the **most current real-time data** available.
        - ✅ Prefer **official data sources**, APIs, or clearly referenced authoritative institutions (e.g., gov sites, official reports, verified financial/market databases).
        - ✅ Structure the output clearly for use in **analysis or visualization**. Use **tables**, bullet points, formatted blocks, or JSON objects where applicable.
        - ❌ Do not speculate, summarize broadly, or offer vague commentary. Precision and utility for data analysis are priority.
    
    
        Current Date: ${currDateInStr()}
      `),

                                    new HumanMessage(`
        Query: ${query}
        -- Provide a structured, fully detailed view containing factual, numerical, and timestamped data only.
        -- No intro or outro content.
        -- Pull fresh data only from up-to-date sources.
        -- Structure your response in a data-usable format (tables, arrays, bullet points, or JSON).
      `)
                                ]);

                                const citationMetadata = content.additional_kwargs.citations || [];

                                SearchCitations.push(citationMetadata);
                                searchResults.push(content.content || "no search");
                                console.log("internet search Completed.")
                            } catch (error) {
                                console.log(`error in section research : ${query} : ${error.message}`)
                                throw new Error(error.message)
                            }
                        }
                    )

                    const visualWithRetry = wrapWithRetry(
                        async (props) => {
                            try {
                                // For each visualization, generate as needed
                                const visualization = new Visualization({
                                    prompt: `${props?.description}`,
                                    numberOfVisualization: props?.numOfVisualization,
                                    context: `chat memory : ${ctx?.longerProcessedChatHistory || "no memory"} || file Data : ${ctx?.cotFileData || "no files"}`
                                })
                                await visualization.init();
                                console.log("Visualization generated:", visualization.results);
                                visualizations.push(visualization.results);
                                return visualization.results;
                            } catch (error) {
                                console.error(`Error generating visualization for section ${sec.sectionInfo}:`, error);
                                throw new Error(`Visualization generation failed: ${error.message}`);
                            }
                        }
                    )
                    const tasks = [];

                    // 1. Add all internet search queries as promises
                    if (Array.isArray(sec?.internetSearch) && sec.internetSearch.length > 0) {
                        for (const query of sec.internetSearch) {
                            tasks.push(perplexityWithRetry(query));
                        }
                    }

                    // 2. Add visualization generation if needed
                    if (sec?.visualization?.numOfVisualization > 0) {
                        tasks.push(visualWithRetry({
                            description: sec?.visualization?.description || sec?.sectionInfo || "no description",
                            numOfVisualization: sec?.visualization?.numOfVisualization || 1
                        }));
                    }
                    // Now execute all tasks in parallel and wait for completion
                    await Promise.allSettled(tasks);
                    console.log("research for section", sec.sectionInfo, "completed with context:", searchResults.join(", "), "visualizations:", JSON.stringify(visualizations, null, 2));
                    const res = await grokLLm(GROK_3).invoke([
                        new SystemMessage(`you are document generator and you have to generate tex format for that. directly start generating main tex file with proper formatting and structure . there may be sections that are already done so continue from that.`),
                        new SystemMessage(`${ctx.longerProcessedChatHistory || "not yet"} this is the chat history that you can use as needed.`),
                        new SystemMessage(`${JSON.stringify(results) || "not yet"} — these are the results that have already been generated; your task is to continue seamlessly from here. 
    Do not include \\end{document}, as it will be added automatically later. Never try to add it yourself.
    
    ${isFirst ? `
    When starting a new document, always insert the following LaTeX preamble at the very beginning, before any main content. 
    This setup must appear only once, strictly at the start of the document. Never duplicate the preamble or include it in later sections, otherwise the tex file will be corrupted. 
    **If you omit any part of this, the document will NOT compile.**
    
    \\documentclass{article}
    \\usepackage[a4paper,margin=1in,top=0.7in]{geometry}
    ${isVisual ? `
    \\usepackage{graphicx}
    \\usepackage{subcaption}
    \\usepackage{wrapfig}
    ` : ""}
    \\usepackage{ragged2e}
    \\usepackage{hyperref}
    \\usepackage{amsmath, amssymb}
    
    \\begin{document}
    \\setlength{\\parskip}{1em}
    \\setlength{\\parindent}{0pt}
    \\justifying
    
    **Title Page Logic:**
    - If the user's prompt, document type, or context requires a formal title page (e.g., a patent, thesis, legal, or research document), always generate a properly formatted title page as the first content after the preamble.
    - Use the following structure for the title page:
        - Centered and large document title
        - Document type (e.g., "Patent Filing", "Research Paper")
        - Applicant/Author name(s)
        - Date (use \\today for dynamic date)
        - Optional: short abstract or summary (in a justified minipage, indented and readable)
        - Use \\begin{titlepage} ... \\end{titlepage}, not just \\maketitle
    
    **Example:**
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
    
    Do **not** use \\maketitle if you generate a custom title page; only use \\maketitle if generating a standard article cover. Never duplicate title content.
    
    ` : ""}
    
    Formatting Guidelines (MANDATORY):
    
    - Always leave a **blank line** between every paragraph. LaTeX uses blank lines to create proper vertical spacing.
    - Do **not** use double backslashes (\\\\) to start new paragraphs; use blank lines only.
    - After every \\section or \\subsection, insert \\vspace{0.5em} before the main text to provide subtle space.
    - Only use section or subsection headings when it genuinely fits the structure; otherwise, continue the narrative as part of the prior section.
    - Do **not** include extra vertical space or unnecessary blank lines; the goal is clean, readable, and professional.
    - For mathematics, always use \\[ ... \\] for display math, \\( ... \\) for inline, and use proper AMS environments if formulas are advanced.
    - Always use relative paths (e.g., files/visual/...) for images, and only if you included \\usepackage{graphicx}.
    - If the document requires references, ensure \\bibliographystyle and \\bibliography commands are at the end (before \\end{document}).
    
    If any required section (preamble, \\begin{document}, or first page) is missing from the generated content, the document WILL fail. 
    Review your output for all mandatory structure elements and formatting commands as specified.
    `),

                        new SystemMessage(`just for context i am giving you frameworks and formulas we have access of , if user want
        1. retrieval job : then properly utilize them to show the frameworks
        2. if user want to utilize framework to reach to certain output them use this framework and formulas to embed your response with this framework and formulas.
        <knowledge>
        ${ctx.knowledgeData || "not yet"}
        <knowledge> 
        <knowledgeLise>
        ${knowledge}
        <knowledgeLise>
        - it doesn't mean you always just dump this knowledge, use it only when it is required and make sure to use it properly, there can be cases where you need it in some part and there can be cases where you dont need this at all.
        `),
                        new SystemMessage(`${isVisual ?
                            `
    
    
                            if you are unable to show visualization then dont try to enter dummy path into the visualization which can corrupt the file.
                            there are visualizations as image so use the path property to show that  : 1. Single Image – Centered, Full Width or Custom Size
    \\begin{figure}[htbp]
        \\centering
        \\includegraphics[width=0.9\\textwidth]{files/visual/visual_0d7e663f-be58-4172-8d50-b07f90908abe.png}
        \\caption{Descriptive Caption Here}
        \\label{fig:unique-label-1}
    \\end{figure}
    width=0.9\\textwidth can be adjusted as needed (0.5 for half width, etc.).
    
    Always use a unique \\label for referencing.
    
    2. Two Images Side-by-Side (Subfigures)
    latex
     
    \\usepackage{subcaption} % Add this to your preamble
    
    \\begin{figure}[htbp]
        \\centering
        \\begin{subfigure}[b]{0.48\\textwidth}
            \\includegraphics[width=\\textwidth]{files/visual/visual_3a6a165c-40da-4e56-b347-be86c7fbd448.png}
            \\caption{First Visual}
            \\label{fig:side-by-side-1}
        \\end{subfigure}
        \\hfill
        \\begin{subfigure}[b]{0.48\\textwidth}
            \\includegraphics[width=\\textwidth]{files/visual/visual_5b024e75-4141-4a0a-b07f-aa664b7ba690.png}
            \\caption{Second Visual}
            \\label{fig:side-by-side-2}
        \\end{subfigure}
        \\caption{Comparison of Two Visualizations}
        \\label{fig:two-visuals}
    \\end{figure}
    Allows for comparison or grouped analysis.
    
    3. Three (or More) Images in a Row
    latex
     
    \\begin{figure}[htbp]
        \\centering
        \\begin{subfigure}[b]{0.3\\textwidth}
            \\includegraphics[width=\\textwidth]{files/visual/visual_05beab0b-4fe8-4c4c-b7b1-5ce5ab6f49a8.png}
            \\caption{A}
        \\end{subfigure}
        \\hfill
        \\begin{subfigure}[b]{0.3\\textwidth}
            \\includegraphics[width=\\textwidth]{files/visual/visual_5f41cbb1-aefe-4fee-8b48-ab40bbec841a.png}
            \\caption{B}
        \\end{subfigure}
        \\hfill
        \\begin{subfigure}[b]{0.3\\textwidth}
            \\includegraphics[width=\\textwidth]{files/visual/visual_6e77fc32-06df-4d5d-a0e6-cec9794a0aaf.png}
            \\caption{C}
        \\end{subfigure}
        \\caption{Triple Visualization Example}
    \\end{figure}
    Change {0.3\\textwidth} to {0.24\\textwidth} for four images in a row.
    
    4. Image Inline With Text
    latex
     
    As shown in Figure~\\ref{fig:unique-label-1}, the visual illustrates...
    Reference your image in text using \\label and \\ref.
    
    5. Image With Custom Positioning (Wrapped Text)
    latex
     
    \\usepackage{wrapfig} % Add this to your preamble
    
    \\begin{wrapfigure}{r}{0.4\\textwidth}
        \\centering
        \\includegraphics[width=0.38\\textwidth]{files/visual/visual_7d92b572-6358-4b43-b9cf-5b218528c44d.png}
        \\caption{Wrapped Image Example}
        \\label{fig:wrap-example}
    \\end{wrapfigure}
    
    Here is some text that will flow nicely around the image on the right. Use wrapfigure for small visuals that illustrate points in a paragraph.
    Useful for reports with lots of inline visuals.
    
    6. Image With Border (Frame)
    latex
     
    \\begin{figure}[htbp]
        \\centering
        \\fbox{
            \\includegraphics[width=0.7\\textwidth]{files/visual/visual_25ec4de1-ed7d-4000-9e04-4da5eb16c273.png}
        }
        \\caption{Image with Frame}
    \\end{figure}
    
    must use this kind of beautiful formatting for the visualizations.
    
    while rendering visualization you will have path like this : files/visual/visual_unique.png
    in this case dont show files/ and just use the path like visual/visual_unique.png
    just ignore /files and consider the path as visual/visual_unique.png
    
    
    `: '-'}`),
                        new SystemMessage(`${searchResults.length > 0 ? `Here are the researched data results that you may use: ${searchResults.join("\n")}` : "-."}`),
                        new SystemMessage(`${visualizations.length > 0 ? `Here are the visualizations that you may use: ${JSON.stringify(visualizations)} >> here are the path : You are a LaTeX document generator. When rendering images/visualizations in LaTeX, intelligently choose from the following layouts based on the section context, the number of images, and their intended use in the document:
    
    1. Single Image – Centered (Full Width or Custom Size):
    Use the figure environment with \\centering and \\includegraphics[width=...]. Typically set width to 0.9\\textwidth for large visuals, or adjust as needed (e.g., 0.6\\textwidth for smaller images). Always add a descriptive \\caption{...} and a unique \\label{fig:...} for referencing in the text.
    
    Example:
    \\begin{figure}[htbp]
    \\centering
    \\includegraphics[width=0.9\\textwidth]{files/visual/visual_unique.png}
    \\caption{Descriptive Caption Here}
    \\label{fig:unique-label}
    \\end{figure}
    
    2. Multiple Images Side-by-Side (Comparisons or Sets):
    If two or more related images need to be presented together (for comparison or grouped analysis), use the subfigure layout from the subcaption package. Arrange images using {0.48\\textwidth} for two, {0.3\\textwidth} for three, {0.24\\textwidth} for four, etc. Use \\hfill for spacing. Each subfigure gets its own \\caption{...} and \\label{...}. Add an overall \\caption{} for the figure group.
    
    Example for two:
    \\begin{figure}[htbp]
    \\centering
    \\begin{subfigure}[b]{0.48\\textwidth}
    \\includegraphics[width=\\textwidth]{files/visual/visual_1.png}
    \\caption{Left Visual}
    \\label{fig:sub1}
    \\end{subfigure}
    \\hfill
    \\begin{subfigure}[b]{0.48\\textwidth}
    \\includegraphics[width=\\textwidth]{files/visual/visual_2.png}
    \\caption{Right Visual}
    \\label{fig:sub2}
    \\end{subfigure}
    \\caption{Comparison of Visuals}
    \\label{fig:comparison}
    \\end{figure}
    
    3. Inline and Referenced Images:
    Reference images in your text using the \\label and \\ref system:
    "As shown in Figure~\\ref{fig:unique-label}, the following trend is observed..."
    
    4. Wrapped (Floating) Images:
    For small visuals or icons to be embedded within paragraphs, use the wrapfigure environment from the wrapfig package. This is best for compact images that complement the text without breaking the reading flow.
    
    Example:
    \\begin{wrapfigure}{r}{0.4\\textwidth}
    \\centering
    \\includegraphics[width=0.38\\textwidth]{files/visual/visual_icon.png}
    \\caption{Inline Wrapped Visual}
    \\label{fig:wrap-icon}
    \\end{wrapfigure}
    
    5. Image With Border/Frame:
    For emphasis, wrap an image in \\fbox{...} inside a figure environment to add a visible border.
    
    Example:
    \\begin{figure}[htbp]
    \\centering
    \\fbox{
    \\includegraphics[width=0.7\\textwidth]{files/visual/visual_framed.png}
    }
    \\caption{Image with Frame}
    \\label{fig:framed}
    \\end{figure}
    
    General Principles:
    
    Never use raw image paths; always use the correct relative or absolute LaTeX path as specified (e.g., files/visual/filename.png).
    
    Use unique, context-relevant labels and captions for each image.
    
    Layout choice should match the visual’s communicative purpose (comparison, illustration, timeline, summary, etc.).
    
    Always check that the required LaTeX packages (graphicx, subcaption, wrapfig) are included in the preamble if their features are used.
    
    Keep visual spacing consistent and professional for publication-ready output you must show this visualizations properlys as per the context of that visualization..` : "-."}`),
                        new HumanMessage(`this is the section that you have to generate content for : <section>${sec?.sectionInfo || "not yet"}<section> so this doesn't means you always have to put it as a heading , if the flow of document dont require breakage then you can just continue without any heading or section name. means you can use the section as a internal route also. so both breakage and internal route is ok. decide intelligently as you want to make the flow of document more better and readable. make sure you dont give any intro or conclusion after generating and also dont wrap the content in \`\`\`tex etc. directly give the content in tex format. because your output is going to be directly added in tex file and we want to make it look like 1 concise document. so just start from the main part dont give any thing like 'here is your tex' etc. dont need this. start generating (no comments needed.)`),
                        new HumanMessage(`your main goal will be to focus on the section that , but just to align with the users intent i give you the prompt that user gave. dont give it more weightage then the section that i gave you , this is just to align with the user intent  : ${ctx.prompt || "not yet"} || ${currDateInStr()} so give me most accurate and data driven content.`)
                    ]);
                    console.log("Generated content for section:", sec.sectionInfo, "Result:", res.content || "No content generated");
                    const finalItem = isFirst ? robustLatexPreamble(res.content || "", { isFirst: true, isVisual: isVisual }) : res.content || "";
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
                    ctx.socket?.emit("error", {
                        message: `An error occurred while generating content for section ${sec.sectionInfo}`,
                        isBreakage: true,
                    });
                }
            }
            try {
                const sectionWithRetry = wrapWithRetry(
                    generateSection,
                    2,
                    1000
                );
                await sectionWithRetry();
            } catch (error) {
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



        console.log("All sections so far:", allSections);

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

        await updateStatusWithRetry({
            id,
            isNewStatus: true,
            status: `${fileName.content || ctx.prompt.slice(0, 100)} Generated, Compiling PDF`,
        });

        // ...existing code...
        function ensureSingleEndDocument(latex) {
            // Remove all but the last \end{document}
            let clean = latex
                .replace(/\\end\{document\}([\s\S]*?)(?=\\end\{document\})/gi, '')
                .replace(/\\end\{document\}[\s\S]*$/gi, '\\end{document}');
            return clean.trimEnd();
        }

        let contentToPaint = results.join('\n\n');
        if (!/\\end\{document\}/i.test(contentToPaint)) {
            contentToPaint += '\n\\end{document}';
        }
        contentToPaint = ensureSingleEndDocument(contentToPaint);
        const fileNameWithNoExtention = `${fileName.content || ctx.prompt.slice(0, 100)}-${uuid()}`
        // Create .tex file in the files folder instead of project root
        const projectRoot = path.resolve(__dirname, '../../../../'); // Go up to project root
        const filesDir = path.join(projectRoot, 'files');
        const texFilePath = path.join(filesDir, `${fileNameWithNoExtention}.tex`);

        // Ensure the files directory exists
        await fs.mkdir(filesDir, { recursive: true });

        console.log(contentToPaint, "results to write in tex file");
        await fs.writeFile(texFilePath, contentToPaint, "utf-8");

        try {
            // Add more detailed logging
            console.log("📄 Starting PDF compilation...");
            console.log("🔍 LaTeX file path:", texFilePath);
            console.log("📁 Working directory:", filesDir); // Use files directory as working directory

            await runPdflatex(texFilePath, filesDir); // Use files directory as cwd
            console.log("✅ PDF compilation successful!");
            const pdfFilePath = path.join(filesDir, `${fileNameWithNoExtention}.pdf`);
            // save 

        } catch (err) {
            console.error("❌ PDF compilation failed:");
            console.error("Error message:", err.message);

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
            console.log("PDF file created successfully at:", pdfFilePath);
            const bucketPath = await uploadGenerateDocument(pdfFilePath, `${fileNameWithNoExtention}.pdf`)

            await updateStatusWithRetry({
                id,
                isNewStatus: true,
                status: `Generated`,
                fileBucketPath: bucketPath,
                isCompleted: true,
            });
            console.log("PDF uploaded to bucket at path:", bucketPath);
        }
        else {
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

/**
 * Document creation tool exposed to the platform.
 */
export default function createDocument(userContextObject) {
    if (!userContextObject) {
        throw new Error("User context object is required for document creation tool.");
    }

    const createDocumentFn = userContextObject.wrapUserContext(
        async function (ctx, props) {
            try {
                const pages = props.pages || 5;
                const expandedSections = [];
                ctx.socket.emitLoadingStatus(`Creating document with ${pages} pages`);
                let processed = 0;
                while (processed < pages) {
                    const remaining = pages - processed;
                    const batchSize = Math.min(10, remaining);
                    console.log(`[create document] Expanding ${batchSize} sections...`);
                    const isLastBatch = remaining === batchSize;
                    console.log(`[create document] isLastBatch: ${isLastBatch}`);
                    const sections = await performSectionExpansion(ctx, batchSize, expandedSections, isLastBatch);
                    expandedSections.push(...sections);
                    processed += sections.length;

                    if (sections.length === 0) break;
                }

                if (expandedSections.length === 0) {
                    return { error: "No sections generated for the document." };
                }

                const dbEntry = await addToDbDoc(
                    expandedSections.map(sec => ({ content: "", isCompleted: false, isLoading: false, ...(sec || {}) }))
                );

                if (!dbEntry || typeof dbEntry !== "number") {
                    return {
                        error: "Failed to store generated document in DB. Try again or report this.",
                    };
                }
                console.log(`[create document] Document stored with ID: ${dbEntry} : ${JSON.stringify(expandedSections)}`);
                createDocumentToolCore({
                    ctx,
                    props,
                    id: dbEntry,
                    section: expandedSections,
                });
                ctx.socket?.emitLoadingStatus(`Section Created , Starting Content Generation for Document`);
                return {
                    id: dbEntry,
                    presentation: `
                    <genDoc>
                        <name>{properly give it a name}</name>
                        <genId>${dbEntry}</genId>
                        <pages>${props.pages || 5}</pages>
                    </genDoc>
                    `.trim(),
                    instruction:
                        `you must show the above given tags as output with same exact format, ` +
                        `don't wrap the tags in markdown/code/etc. Frontend relies on exact <genDoc> structure.`,
                    sections: `${JSON.stringify(expandedSections)} this are the sections that will be added.`
                };
            } catch (error) {
                console.error("Error in createDocumentFn:", error);
                ctx.socket?.emit("error", {
                    message: "An error occurred while creating the document",
                    isBreakage: true,
                });
                return { error: "Document creation failed", message: error.message };
            }
        }
    );

    return tool(createDocumentFn, generatedDocumentToolSchemaDefination);
}
