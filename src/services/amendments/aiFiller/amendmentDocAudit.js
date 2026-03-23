import fs from "fs";
import path from "path";
import os from "os";
import { createCanvas } from "canvas";
import { v4 as uuidv4 } from "uuid";
import { createRequire } from "module";
import { uploadImage } from "../../../db/services/bucket/uploadImage.js";
import z from "zod";
import { textAda002 } from "../../../config/constants.js";
import { tool } from "@langchain/core/tools";
import { queryPinecone } from "../../pineconeStore.js";
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { storeAmendmentImprovement } from "../../../db/services/MTR/auditAmendment/storeAmendmentImprovement.js";
const require = createRequire(import.meta.url);
const { getDocument, GlobalWorkerOptions } = require("pdfjs-dist/legacy/build/pdf.js");
GlobalWorkerOptions.workerSrc = require.resolve("pdfjs-dist/legacy/build/pdf.worker.js");
function sanitizeNameForPath(name) {
    return String(name ?? "")
        .replace(/[^a-zA-Z0-9-_]/g, "_")
        .replace(/_+/g, "_")
        .slice(0, 128);
}

export async function snapshotAndUpload(pdfPath, pageNumber, destPath, scale = 2.0) {
    console.log(`📷 Creating snapshot: ${destPath} page ${pageNumber}`);

    const data = new Uint8Array(fs.readFileSync(pdfPath));
    const pdf = await getDocument({ data }).promise;

    if (pageNumber < 1 || pageNumber > pdf.numPages) {
        throw new Error(`Page ${pageNumber} out of range (1..${pdf.numPages})`);
    }

    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale });
    const canvas = createCanvas(viewport.width, viewport.height);
    const ctx = canvas.getContext("2d");

    // 👇 Tell PDF.js to include AcroForm / annotations
    await page.render({
        canvasContext: ctx,
        viewport,
        renderInteractiveForms: true
    }).promise;

    const annotations = await page.getAnnotations();
    console.log(`📝 Processing ${annotations.length} form fields on page ${pageNumber}`);

    annotations.forEach((ann) => {
        if (ann.subtype !== "Widget") return;

        const rect = ann.rect; // [llx, lly, urx, ury]
        const x = rect[0] * scale;
        const y = viewport.height - rect[3] * scale; // use top of rect
        const width = (rect[2] - rect[0]) * scale;
        const height = (rect[3] - rect[1]) * scale;

        ctx.font = "16px Arial";
        ctx.fillStyle = "red";
        ctx.textBaseline = "top";

        if (ann.fieldType === "Tx" && ann.fieldValue) {
            // 📝 Text field: wrap inside its rectangle
            const words = String(ann.fieldValue).split(/\s+/);
            let line = "";
            let lineHeight = 14;
            let cursorY = y + 2;

            words.forEach((word) => {
                let testLine = line + word + " ";
                let { width: testWidth } = ctx.measureText(testLine);
                if (testWidth > width - 4) {
                    ctx.fillText(line, x + 2, cursorY);
                    line = word + " ";
                    cursorY += lineHeight;
                } else {
                    line = testLine;
                }
            });
            if (line) ctx.fillText(line, x + 2, cursorY);

        } else if (ann.fieldType === "Btn") {
            // ☑️ Checkbox or radio button
            ctx.strokeStyle = "black";
            ctx.strokeRect(x + 2, y + 2, width - 4, height - 4);

            if (ann.checkBox && ann.fieldValue === "Yes") {
                ctx.fillText("✓", x + 4, y); // draw tick
            }
        } else if (ann.fieldType === "Ch" && ann.fieldValue) {
            // 🔽 Dropdown / choice
            ctx.fillText(ann.fieldValue, x + 2, y + 2);
        }
    });

    const uniqueId = uuidv4();
    const tmpFile = path.join(
        "uploads/",
        `snap-${sanitizeNameForPath(destPath)}-p${pageNumber}-${uniqueId}.png`
    );

    fs.writeFileSync(tmpFile, canvas.toBuffer("image/png"));

    const remotePath = `${destPath}-p${pageNumber}-${uniqueId}`;
    const result = await uploadImage(tmpFile, remotePath);

    try { fs.unlinkSync(tmpFile); } catch { }

    console.log(`✅ Snapshot uploaded: ${remotePath}`);
    return result;
}
function initializeAmendmentTool({
    fileNamespace = ""
}) {
    // initialize the tool with user context
    const namespace = fileNamespace || ""
    const vectorStoreFile = "ai-formula-session-001"
    const embeddingModel = textAda002;

    const getfileData = tool(
        async function (props) {
            console.log(`🔍 Querying file data: "${props.searchQuery || 'all'}" (${props.numOfDocuments || 50} chunks)`);

            try {
                const searchQuery = props.searchQuery || "";
                const numOfDocuments = props.numOfDocuments || 50;
                let pineConeData = []
                const docsToFetch = Math.min(Math.max(numOfDocuments || 50, 50), 500);

                pineConeData = await queryPinecone(
                    searchQuery || "",
                    docsToFetch,
                    {
                        indexName: vectorStoreFile,
                        namespace: namespace || "",
                        embeddingModel: embeddingModel,
                    }
                );

                const fileNames = []
                // merge all the embedded data into one string
                const fileDataMerged = pineConeData.map((item) => {
                    if (item.metadata && item.metadata.fileName && !fileNames.includes(item.metadata.fileName)) {
                        fileNames.push(item.metadata.fileName);
                    }
                    const fileName = item.metadata.fileName || "";
                    if (fileName) {
                        return `<FILECONTENT> File Name: ${fileName} >  ${item.pageContent}<FILECONTENT>`;
                    }
                    return item.pageContent;
                }).join("<CHUNK>");
                const res = `This is the file that user have uploaded and this is the data that we have extracted from the file(YOU CAN CALL THIS TOOL AGAIN IF YOU WANT FURTHER DETAILS USING THIS DATA):
                  ${fileNames.length > 0 ? `file names : ${fileNames.join(", ")}` : " "}
                  ${fileDataMerged}`;

                console.log(`✅ Retrieved data from ${fileNames.length} files, ${pineConeData.length} chunks, ${fileDataMerged.length} chars`);
                return {
                    uploadedFileContext: res,
                };
            } catch (error) {
                console.error("❌ Error in getfileData tool:", error.message);
                return {
                    res: "Error occurred while getting file data ,ignore this and move forward with the process"
                }
            }
        },
        {
            name: "get_file_data",
            description:
                `this tool helps you to get the file data from the file that is uploaded by user 
                (in most case 1040 tax return), this will be used for getting the data from file and use it in the process.if you have not called this tool 1 time then must call this tool`,
            schema: z.object({
                searchQuery: z
                    .string()
                    .describe("provide query of what to search inside file for user"),
                numOfDocuments: z.number().describe("number of documents chunks to be fetched from file(range must be 50-500)")

            }),
        }
    )
    return getfileData;
}

function parseAmendmentSuggestions(aiResponse) {
    console.log(`🔍 Parsing AI suggestions from ${aiResponse.length} characters`);

    try {
        const suggestions = [];
        // Match each [[FormName]:[...]] block
        const regex = /\[\[([^\]]+)\]:\[((?:(?!\]\]).)+)\]\]/gs;
        let match;

        while ((match = regex.exec(aiResponse)) !== null) {
            const name = match[1].trim();
            const revision = match[2].trim();
            suggestions.push({ name, revision });
        }

        if (suggestions.length === 0) {
            console.log("⚠️ No structured matches found in AI response");
            // your fallback logic can stay here
        } else {
            console.log(`✅ Parsed ${suggestions.length} amendment suggestions`);
        }

        return suggestions;
    } catch (error) {
        console.error("❌ Error parsing amendment suggestions:", error);
        return [];
    }
}

export async function amendmentDocAudit({ amendmentFilePaths = [], analysisReport = "", auditReport = "", fileNamespace = "", refinementChats = [] }) {
    console.log(`🏁 Starting amendment audit for ${amendmentFilePaths.length} files`);
    try {
        // Step 1: Process all amendment files and generate images
        const allProcessedFiles = [];
        for (const fileObj of amendmentFilePaths) {
            try {
                const { path: filePath, name: formName } = fileObj;
                console.log(`� Processing form: ${formName} at ${filePath}`);
                const data = new Uint8Array(fs.readFileSync(filePath));
                const pdf = await getDocument({ data }).promise;
                const totalPages = pdf.numPages;
                const sanitizedFormName = sanitizeNameForPath(formName || path.basename(filePath));
                const images = await Promise.all(
                    Array.from({ length: totalPages }, async (_, i) => {
                        const url = await snapshotAndUpload(
                            filePath,
                            i + 1,
                            `snapshots/${sanitizedFormName}-page${i + 1}`
                        );
                        return {
                            url,
                            page: i + 1,
                            formName: formName
                        };
                    })
                );

                allProcessedFiles.push({
                    formName: formName,
                    filePath: filePath,
                    images: images
                });

                console.log(`✅ Generated ${images.length} snapshots for ${formName}`);
            } catch (error) {
                console.error(`❌ Failed to process ${fileObj.path}:`, error?.message);
            }
        }

        // Step 2: Combine all images and call AI model once
        const allImages = allProcessedFiles.flatMap(file => file.images);
        console.log(`📊 Generated ${allImages.length} total snapshots for AI audit`);

        if (allImages.length === 0) {
            console.log("⚠️ No snapshots generated - skipping AI analysis");
            return;
        }

        // Step 3: Generate single AI suggestion for all forms
        console.log("🤖 Initializing AI agent for comprehensive audit");
        const tools = [initializeAmendmentTool({ fileNamespace })];
        const llm = new ChatOpenAI({
            model: "o3-2025-04-16",
        });

        const structuredLLM = llm;
        const agent = createReactAgent({
            tools,
            llm: structuredLLM,
        });

        // Get form names for the prompt
        const formNames = allProcessedFiles.map(file => file.formName).join(", ");
        console.log(`📝 Auditing forms: ${formNames}`);

        let message = [
            new SystemMessage(`You are **Amendment Pack Audit Agent**, a specialized reasoning agent that reviews completed IRS amendment packs. 
Your role is to perform a strict audit of amendment forms generated by the Form Filler Agent. 
You must carefully evaluate whether the amendment pack is accurate, compliant, and consistent with the taxpayer's uploaded Form 1040 (or other source files), as well as the audit and analysis reports.

### CRITICAL: Response Format Requirements
You are auditing multiple forms: ${formNames}

For EACH form, you MUST provide suggestions in this EXACT format:
[[FormName]:[suggestion content]]

Examples:
[[1040X]:[Change line 5 from $5000 to $6000 based on W-2 data
- Verify spouse SSN on line 2
- Update filing status to Married Filing Jointly]]
[[8879]:[Add missing signature date on line 4
- Verify PIN matches taxpayer records]]

### Important Rules:
- Use the EXACT form names provided: ${formNames}
- Each suggestion must be enclosed in double brackets with colon separator
- If a form needs NO improvements, write: [[FormName]:[none]]
- Be specific and actionable with suggestions
- Include page numbers when possible
- Focus on red-filled content in images (AI-filled data)
- change the verbosity 

When you finish analyzing the filled amendment forms:

1. If you are fully satisfied with the data quality and believe the form is ready for human signature and submission without any further refinement, then include the special keyword:

   none-xyz

   Rule:
   - If your response includes "none-xyz", the system will stop all further refinement steps.
   - The amendment package will then be passed directly to the human for signature and submission.

2. If you believe that some forms require improvement while others do not, then DO NOT include "none-xyz".
   - Instead, provide suggestions for the specific form(s) that need improvement.
   - Only forms that you flag with suggestions will be revised further.

### Core Requirements:
- **Be objective and compliance-focused** - Every output must improve Form Filler Agent reliability
- **Avoid noise** - No unnecessary, cosmetic, or low-impact feedback
- **Stay concise but thorough** - Provide enough detail to fix problems
- **Audit > Suggestion** - Critically audit, don't brainstorm

Tools: You have access to user uploaded files and amendment documents for cross-verification.`),
            ...(refinementChats && Array.isArray(refinementChats) && refinementChats.length > 0 ? [
                new SystemMessage(`Chat Memory starts(make sure to analyze this data and keep growing if everything looks good.never stop progressing ahead, never get stuck in same kind of changes that are already suggested previous and changed in images.) > `),
                ...refinementChats,
                new SystemMessage(`< Chat Memory ends  `)
            ] : []),
            new HumanMessage(`make sure that you should just focus on data and fields that ai agent can fill, and dont focus on fields like signature and some data that are personal which maybe not present to ai form filler agent. so dont try to micro manage the data that ai agent cant fill. so focus on the data that ai form filler agent can fill, since the job is to check the placement ,calculation and accurate of data that ai form filler agent can fill. if form filler have already entered some personal data then it's ok, because main goal is to fill maximum personal,financial and derivative data. never try to recommend another new supporting document , that is not possible for ai form filler, it can only fill the form and make changes on images you see.  `),
            new HumanMessage(`Analysis Report:
${analysisReport}

Audit Report (if any):
${auditReport}

Forms to audit: ${formNames}

Remember: Respond in the format [[FormName]:[suggestions]] for each form. If no improvements needed for a form, then strictly return only "none-xyz" for that form. dont give weak and small changes , never give recompute job ,rather you need to perform it and just tell what to change in which place. `),

        ];

        // Add all images to the message
        if (allImages && allImages.length > 0) {
            message.push(
                ...(allImages.map(img => {
                    return new HumanMessage({
                        content: [
                            {
                                type: "image_url",
                                image_url: { url: img.url }
                            },
                            {
                                type: "text",
                                text: `Form: ${img.formName}, Page: ${img.page}. Red content is AI-filled data to verify.`
                            }
                        ]
                    });
                }))
            );
        }

        console.log(`🚀 Invoking AI agent with ${message.length} message components...`);
        const response = await agent.invoke({
            messages: message
        });

        const aiContent = response?.messages
            .filter(i => i.getType() === "ai")
            .map(i => i?.content)
            .filter(i => i !== undefined && i !== "")?.[0] || "none";

        console.log(`🧾 AI audit complete - Response : ${aiContent} chars`);

        if (aiContent?.toLowerCase()?.includes("none-xyz")) {
            console.log("✅ AI approved all forms - no refinement needed");

            return {
                suggestion: [],
                imageUrls: allImages.map(i => i.url),
                isRefinementNeeded: false
            }
        }

        // Step 4: Parse the AI response to separate suggestions for each form
        const parsedSuggestions = parseAmendmentSuggestions(aiContent);

        // Step 5: Store results for each form
        console.log(`💾 Storing audit results for ${allProcessedFiles.length} forms`);

        for (const processedFile of allProcessedFiles) {
            try {
                let formSuggestion = parsedSuggestions.find(s => s.name === processedFile.formName);

                if (!formSuggestion) {
                    formSuggestion = parsedSuggestions.find(s =>
                        s.name.toLowerCase().includes(processedFile.formName.toLowerCase()) ||
                        processedFile.formName.toLowerCase().includes(s.name.toLowerCase())
                    );
                }

                const improvement = formSuggestion?.revision || "none";
                const isImprovement = improvement !== "none" && improvement.trim() !== "";

                await storeAmendmentImprovement({
                    imageUrls: processedFile.images.map(i => i.url),
                    improvement: improvement,
                    isImprovement: isImprovement,
                });

                console.log(`✅ Stored result for ${processedFile.formName}: ${isImprovement ? 'needs improvement' : 'approved'}`);
            } catch (error) {
                console.error(`❌ Failed to store result for ${processedFile.formName}:`, error?.message);
            }
        }
        console.log(`🎯 Audit complete - ${parsedSuggestions.length} suggestions generated, refinement needed: true`);
        return {
            suggestion: parsedSuggestions,
            imageUrls: allImages.map(i => i.url),
            isRefinementNeeded: parsedSuggestions.length > 0
        };
    } catch (error) {
        console.error("❌ Amendment audit failed:", error);
        throw error;
    }
}
