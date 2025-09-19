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
import { DocumentGenerator } from "../../docGenModule/doc.js";


export default function createDocument(userContextObject) {
    if (!userContextObject) {
        throw new Error("User context object is required.");
    }

    const createDocumentFn = userContextObject.wrapUserContext(
        async function (ctx, props) {
            try {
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
                    onStatusUpdate: (status) => {
                        // Handle status updates
                        logActivity("createDocument", "Status update", { status });
                    },
                    onLoadingStatus: (type, message) => {
                        ctx.socket.emitLoadingStatus(message);
                    },
                    onError: (error) => {
                        ctx.socket.emit("error", error);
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
                        await updateStatusWithRetry({
                            id: docGen.dbEntry,
                            index: e.index,
                            isLoading: true,
                        });
                    }
                });

                docGen.on("sectionComplete", async (e) => {
                    if (docGen.dbEntry) {
                        await updateStatusWithRetry({
                            id: docGen.dbEntry,
                            index: e.index,
                            isLoading: false,
                            isCompleted: true,
                            content: e.content || "not yet",
                            status: `${e.index + 1}/${e.total || 1} sections Completed`,
                        });
                    }
                });

                docGen.on("sectionError", async (e) => {
                    if (docGen.dbEntry) {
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

                docGen.on("documentComplete", async (e) => {
                    if (docGen.dbEntry) {
                        await updateStatusWithRetry({
                            id: docGen.dbEntry,
                            status: `Generated`,
                            fileBucketPath: e.bucketPath,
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