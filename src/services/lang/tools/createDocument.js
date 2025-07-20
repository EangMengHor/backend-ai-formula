import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { expandedDocSectionSchema } from "../../../Schema.js";
import { grokLLm } from "../llms.js";
import { addToDbDoc } from "../../../db/services/generatedDoc/addToDbDoc.js";
import { generatedDocumentToolSchemaDefination } from "./toolSchemaDefination.js";
import { tool } from "@langchain/core/tools";
import { GROK_3 } from "../llmModels.js";
import { knowledge } from "../../../constants.js";
import { v4 as uuid } from "uuid";
import { writeFileSync } from "fs";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import { fileURLToPath } from "url";


const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
                new HumanMessage(`User's message: ${ctx.prompt}`),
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

        // const [searchResults,visualizations]

        let results = []
        let allSections = section.map(sec => sec.sectionInfo || "not yet");
        console.log("All sections to process:", allSections);

        for (const sec of section) {

            try {
                console.log(sec, "processing section.....");
                const isFirst = results.length === 0;

                const res = await grokLLm(GROK_3).invoke([
                    new SystemMessage(`you are document generator and you have to generate tex format for that. directly start generating main tex file with proper formatting and structure . there may be sections that are already done so continue from that.`),
                    new SystemMessage(`${ctx.longerProcessedChatHistory || "not yet"} this is the chat history that you can use as needed.`),
                    new SystemMessage(`${JSON.stringify(results) || "not yet"} — these are the results that have already been generated; your task is to continue seamlessly from here. Do not include \end{document}, as it will be added automatically later. 
${isFirst ? `If this is the start of the document and there is no preamble, generate one using \\documentclass{article}, the necessary packages, and \\begin{document}, along with geometry settings suitable for the document’s tone. ` : ""}

When writing LaTeX content, always leave a **blank line** between every paragraph. This is critical—LaTeX uses blank lines to create proper vertical spacing between paragraphs. Do not use double backslashes (\\) to start new paragraphs; only blank lines. After every \\section or \\subsection, insert \\vspace{0.5em} before the main text to provide a subtle space. Do not insert extra vertical space or unnecessary blank lines; the goal is clean, readable, and professional output.

Only use section or subsection headings when it genuinely fits the structure; otherwise, continue the narrative as part of the prior section. Ensure the output is visually balanced and will produce a professional, well-spaced PDF.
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
                    new HumanMessage(`this is the section that you have to generate content for : <section>${sec?.sectionInfo || "not yet"}<section> so this doesn't means you always have to put it as a heading , if the flow of document dont require breakage then you can just continue without any heading or section name. means you can use the section as a internal route also. so both breakage and internal route is ok. decide intelligently as you want to make the flow of document more better and readable. make sure you dont give any intro or conclusion after generating and also dont wrap the content in \`\`\`tex etc. directly give the content in tex format. because your output is going to be directly added in tex file and we want to make it look like 1 concise document. so just start from the main part dont give any thing like 'here is your tex' etc. dont need this. start generating`),
                    new HumanMessage(`your main goal will be to focus on the section that , but just to align with the users intent i give you the prompt that user gave. dont give it more weightage then the section that i gave you , this is just to align with the user intent  : ${ctx.prompt || "not yet"}`)
                ]);

                console.log("Generated content for section:", sec.sectionInfo, "Result:", res.content || "No content generated");

                results.push(res.content || "");

            } catch (error) {
                console.error("Error generating content for section:", sec.sectionInfo, error);
                ctx.socket?.emit("error", {
                    message: `An error occurred while generating content for section ${sec.sectionInfo}`,
                    isBreakage: true,
                });
            }
        }



        console.log("All sections so far:", allSections);

        const fileName = await grokLLm(GROK_3).invoke([

            new SystemMessage(`you will be given some sections of that file and you need to generate file name of that file`),
            new SystemMessage(`this is the sections that you have to generate file name for : ${allSections}`),
            new HumanMessage(`based on those sections generate the name without any extension just a name with spaces.
                    your output for example can be
                    'tesla stock analysis for 2023-2025'

                    that is it , just generate the name without any extension and just a name with spaces.
                    make sure it is [a-z][A-Z][0-9] and spaces only, no special characters or symbols which can currpt the file name.
                    `)

        ]);

        const fileNameWithNoExtention = `${fileName.content || ctx.prompt.slice(0, 100)}-${uuid()}`
        const texFilePath = path.join(__dirname, `${fileNameWithNoExtention}.tex`);
        writeFileSync(texFilePath, results.join(`\n\n`) + `\n\\end{document}`, "utf-8");

        const { stdout, stderr } = await execAsync(
            `pdflatex -interaction=nonstopmode "${fileNameWithNoExtention}.tex"`,
            { cwd: __dirname }
        );
    } catch (error) {
        console.error("Error in createDocumentToolCore:", error);
        ctx.socket?.emit("error", {
            message: "An error occurred while creating the document",
            isBreakage: true,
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
                ctx.socket.emitLoadingStatus(`Creating document with ${pages} pages...`);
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
