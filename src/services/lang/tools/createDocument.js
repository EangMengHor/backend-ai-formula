import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { expandedDocSectionSchema } from "../../../config/Schema.js";
import { anthropicLLm, grokLLm, openaiLLm, perplexityLLm } from "../llms.js";
import { addToDbDoc } from "../../../db/services/generatedDoc/addToDbDoc.js";
import { generatedDocumentToolSchemaDefination } from "./toolSchemaDefination.js";
import { tool } from "@langchain/core/tools";
import { GPT4_1, GROK_3, GROK_4, sonarPro } from "../llmModels.js";
import { fileDataVector, knowledge, textAda002 } from "../../../config/constants.js";
import { v4 as uuid } from "uuid";
import { stat, writeFileSync } from "fs";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import { fileURLToPath } from "url";
import { runPdflatex } from "../../../../renderPdf.js";
import fs from 'fs/promises';
import { formatCitation, robustLatexPreamble, sanitizeGraphics, wrapWithRetry } from "../../../utils/utils.js";
import { Visualization } from "../visualizations/visualization.js";
import { currDateInStr } from "../prompts/arx_system_config.js";
import { uploadGenerateDocument } from "../../../db/services/bucket/uploadGeneratedDocument.js";
import { updateIndexElement } from "../../../db/services/generatedDoc/updateIntexElement.js";
import { queryPinecone } from "../../pineconeStore.js";
import { getDbDoc } from "../../../db/services/generatedDoc/getDbDoc.js";
import { generateAllImages } from "../../images/docGenImage.js";
import { DocumentGenerator } from "../../docGenModule/doc.js";
import { updateDbDoc } from "../../../db/services/generatedDoc/updateDbDoc.js";
// event to handle
//  1.sectionGenChunkUpdate  :emit event 
// 2.sectionExpansionComplete : store in database4
// 3. 
const updateStatusWithRetry = wrapWithRetry(
    updateIndexElement,
    2,
    1000
)
export default function createDocument(userContextObject) {
    if (!userContextObject) {
        throw new Error("User context object is required.");
    }

    const createDocumentFn = userContextObject.wrapUserContext(
        async function (ctx, props) {
            try {
                console.log(props, " createDocument called with props");
                const pages = (props.pages > 50 ? 50 : props.pages) || 5;
                const intent = props.completeGoal || "";

                // Create DocumentGenerator instance with context
                const docGen = new DocumentGenerator({
                    isFileData: ctx.isFileData || false,
                    fileDataNamespace: ctx.fileDataNamespace || "",
                    longerProcessedChatHistory: ctx.longerProcessedChatHistory || "",
                    prompt: ctx.prompt || "",
                    cotFileData: ctx.cotFileData || "",
                    fireNForget: true,
                    metadata: props?.metadata || {},
                    onStatusUpdate: (status) => {
                        // Handle status updates
                        logActivity("createDocument", "Status update", { status });
                    },
                    onLoadingStatus: (type, message) => {
                        ctx.socket.emitLoadingStatus(message);
                    }
                });

                // Create initial DB entry

                const initialDbEntry = await addToDbDoc([]);
                if (!initialDbEntry || typeof initialDbEntry !== "number") {
                    throw new Error("Failed to create initial document in DB.");
                }
                docGen.dbEntry = initialDbEntry;

                docGen.on("statusUpdate", async (e) => {
                    if (docGen.dbEntry) {
                        console.log(e, "Status update event", "ID:", docGen.dbEntry);
                        await updateStatusWithRetry({
                            id: docGen.dbEntry,
                            ...e
                        });
                    }
                });


                docGen.on("sectionGenChunkUpdate", async (e) => {
                    ctx.socket.emitLoadingStatus(`Document Sections Brainstorming in progress: ${e.processed}/${e.total} sections completed.`);
                });

                docGen.on("documentSectionProgress", async (e) => {
                    if (docGen.dbEntry) {
                        console.log(e, "Section progress event[completedEvent]", "ID:", docGen.dbEntry, docGen.expandedSections?.indexOf(e.section) ?? (e.index || 0), "<index");
                        await updateStatusWithRetry({
                            id: docGen.dbEntry,
                            index: docGen.expandedSections?.indexOf(e.section) ?? (e.index || 0),
                            isLoading: e.isLoading ?? false,
                            isCompleted: e.isCompleted ?? false,
                            content: e.content ?? "",
                            status: e.isCompleted ? `Section ${docGen.expandedSections?.indexOf(e.section) + 1} completed` : e.isLoading ? `Section ${docGen.expandedSections?.indexOf(e.section) + 1} in progress` : `Section ${docGen.expandedSections?.indexOf(e.section) + 1} pending`,
                        });
                    }
                });

                // store the sections in datbase
                docGen.on("sectionExpansionComplete", async (e) => {
                    if (docGen.dbEntry) {
                        console.log(e, "Section expansion complete event", "ID:", docGen.dbEntry);
                        await updateDbDoc(
                            docGen.dbEntry,
                            {
                                content: e.sections.map(sec => ({ content: "", isCompleted: false, isLoading: false, ...(sec || {}) })),
                            }
                        );
                    }

                });

                docGen.on("error", async (e) => {
                    if (docGen.dbEntry) {
                        console.log(e, "PDF compilation error event", "ID:", docGen.dbEntry);
                        await updateDbDoc(
                            docGen.dbEntry,
                            {
                                isError: true,
                                status: `PDF Compilation Error: ${e?.error ?? e.error?.message}`
                            }
                        );
                    }
                })

                docGen.on("sectionError", async (e) => {
                    if (docGen.dbEntry) {
                        console.log(e, "Section error event", "ID:", docGen.dbEntry);
                        await updateStatusWithRetry({
                            id: docGen.dbEntry,
                            index: e.index,
                            isLoading: false,
                            isCompleted: false,
                            content: `Error generating section ${e.section.sectionInfo}: ${e.error.message}`,
                            status: `Error generating section ${e.section.sectionInfo}`,
                        });


                    }
                });

                docGen.on("documentUploaded", async (e) => {
                    if (docGen.dbEntry) {
                        console.log(e, "Document complete event", "ID:", docGen.dbEntry, e);
                        await updateStatusWithRetry({
                            id: docGen.dbEntry,
                            status: `Generated`,
                            fileBucketPath: e.publicUrl,
                            isCompleted: true,
                        });
                    }
                });

                await docGen.generateSections(props);
                // Generate the document (fire and forget)
                docGen.generate({
                    pages: pages,
                    coverPage: props.coverPage,
                    completeGoal: intent,
                    metadata: props?.metadata || {
                        includeTableOfContent: false
                    },
                });

                // Return immediately with the dbEntry
                ctx.socket.emitLoadingStatus(`Document Planning Done, Generating Document.`);

                return {
                    instructiontoai: `Output follows exact <genDoc> structure for frontend. if you dont show this presentation in your response then user will not be able to see the document in frontend. so must show that whole exact presentation in your response. do not return tex or latex format otherwise it gives error, dont include any extra information. just below text
                    - no latex or tex format output is needed, just output that is shown below. nothing else. (especially latex and tex , dont include latex and tex format anywhere.)
                    your output must be :
                    <genDoc>
                        <name>{give it a good name based on user's prompt}</name>
                        <genId>${docGen.dbEntry}</genId>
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