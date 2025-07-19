import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { expandedDocSectionSchema } from "../../../Schema.js";
import { grokLLm } from "../llms.js";
import { addToDbDoc } from "../../../db/services/generatedDoc/addToDbDoc.js";
import { generatedDocumentToolSchemaDefination } from "./toolSchemaDefination.js";
import { tool } from "@langchain/core/tools";
import { GROK_3 } from "../llmModels.js";
import { knowledge } from "../../../constants.js";

/**
 * Expands document into structured sections using Grok LLM.
 */
async function performSectionExpansion(ctx, sectionsToAdd = 5, existingSections = [], isLastBatch = false) {
    try {
        const llm = grokLLm(GROK_3);
        const llmWithStructuredResponse = llm.withStructuredOutput(expandedDocSectionSchema(sectionsToAdd));

        let processedSections = 0;
        let results = [];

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
                new SystemMessage(`${isLastBatch ? `this batch is final and last batch so generate ${sectionsToAdd} sections showing end of the document.` : `-`}`),
                new HumanMessage(`User's message: ${ctx.prompt}`),
                new HumanMessage(
                    existingSections.length > 0
                        ? `Existing sections: ${existingSections.join(", ")}`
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
                    const batchSize = Math.min(5, remaining);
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
                    expandedSections.map(title => ({ title, content: "" }))
                );

                if (!dbEntry || typeof dbEntry !== "number") {
                    return {
                        error: "Failed to store generated document in DB. Try again or report this.",
                    };
                }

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
                    sections: `${expandedSections.join(",")}`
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
