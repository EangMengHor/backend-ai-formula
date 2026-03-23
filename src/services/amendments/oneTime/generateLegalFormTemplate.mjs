// This module takes a blank IRS form PDF and generates a template with form fields and accurate labels.
// Pipeline:
// 1) OCR the whole form
// 2) Extract form fields (pdf-lib driven extractor)
// 3) Enhance labels (LLM)
// 4) Merge fields with OCR context and produce final template
//
// Key robustness fixes:
// - Proper p-limit usage (return/await promises), Promise.allSettled for batch
// - Guard pages with zero fields (skip LLM for those pages)
// - Validate OCR structure/length
// - Deduplicate completed forms and write files once at the end
// - No hard-coded API keys; uses env
// - Clearer indexing and safer merges

import axios from "axios";
import FormData from "form-data";
import fs from "fs"; // keep sync writes for simplicity and atomicity
import path from "path";
import z from "zod";
import pLimit from "p-limit";

import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

import { extractPdfFormData } from "../pdf-extractor.mjs";
import { LabelEnhancementService } from "../../../../test/legalFiller/enhanced-pdf-extractor.mjs";
import { storeAutoFormFiller } from "../../../db/services/MTR/storeAutoFormFiller.js";
import { getAutoFormFiller } from "../../../db/services/MTR/getAutoFormFiller.js";
import { snapshotAndUpload } from "../snapshotAndUpload.js";
import { wrapWithRetry } from "../../../utils/utils.js";
import { resultIRS } from "../../../config/IRSConstants.js";

// ---------- Config ----------
const FORM_CONCURRENCY = 7;          // Max forms processed in parallel
const PAGE_CONCURRENCY = 5;          // Max pages (per form) processed in parallel
const OCR_API = "https://backend.jamesscott.tech/webhook/pdf-ocr";

const eachFormLimit = pLimit(FORM_CONCURRENCY);
const pageLimit = pLimit(PAGE_CONCURRENCY);

// Pre-seeded forms list (deduped below); we'll write once at the end
const completedFormsSeed = [
    "Schedule 2 (Form 1040)",
    "Form 1040-X",
    "Schedule 3 (Form 1040)",
    "Schedule 1 (Form 1040)",
    "Schedule A (Form 1040)",
    "Schedule D (Form 1040)",
    "Schedule B (Form 1040)",
    "Schedule C (Form 1040)",
    "Schedule SE (Form 1040)",
];

// Use a Set to avoid duplicates during concurrent processing
const completedFormsSet = new Set(completedFormsSeed);
const incompleteFormsSet = new Set();

// ---------- Helpers ----------
function ensureEnv(key) {
    const val = process.env[key];
    if (!val) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
    return val;
}

async function getOCROfDoc(filePath) {
    const formData = new FormData();
    // The OCR service expects the file under "data"
    formData.append("data", fs.createReadStream(filePath), {
        filename: path.basename(filePath),
        contentType: "application/pdf",
    });

    const { data } = await axios.post(OCR_API, formData, {
        headers: { ...formData.getHeaders() },
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
    });
    return data;
}

/**
 * Normalize enhancedFormData.fieldsByPages into an array indexed by page (0-based).
 * Accepts either an array or an object keyed by page number (string/number).
 */
function normalizeFieldsByPages(fieldsByPages) {
    if (!fieldsByPages) return [];
    if (Array.isArray(fieldsByPages)) {
        // Already an array of page arrays
        return fieldsByPages.map((pageFields) =>
            Array.isArray(pageFields) ? pageFields : []
        );
    }
    // Object case: keys are page indices (string/number)
    const keys = Object.keys(fieldsByPages)
        .filter((k) => fieldsByPages[k])
        .sort((a, b) => Number(a) - Number(b));
    return keys.map((k) => (Array.isArray(fieldsByPages[k]) ? fieldsByPages[k] : []));
}

function sanitizeNameForPath(name) {
    return String(name ?? "")
        .replace(/[^a-zA-Z0-9-_]/g, "_")
        .replace(/_+/g, "_")
        .slice(0, 128);
}

// ---------- LLM Schema ----------
const EachAiFormRefinementSchema = z.object({
    accurateFormLabel: z.string().describe("Using the OCR content, provide the label for the form field."),
    whatToFill: z.string().describe("Short instruction for what to fill in this field, assuming data comes from 1040 returns."),
    i: z.number().describe("Index number of this field on the given page."),
});

const aiFormRefinementSchema = z.object({
    fields: z
        .array(EachAiFormRefinementSchema)
        .describe(
            "Return one item per input field with accurate label and whatToFill. Coverage must be 100% for the provided fields."
        ),
});

// ---------- Main per-form worker ----------
async function generateFormTemplate({ relativePath, formName }) {
    const filePath = path.join(process.cwd(), relativePath);
    const sanitizedFormName = sanitizeNameForPath(formName);

    console.log(`\n1️⃣ Starting: ${formName} @ ${filePath}`);

    // If template already exists in DB, skip heavy work
    const storedData = await getAutoFormFiller({ documentName: formName });
    if (storedData) {
        completedFormsSet.add(formName);
        console.log(`↪️ Skipped (already in DB): ${formName}`);
        return { status: "skipped", formName };
    }

    // OCR
    const ocrData = await getOCROfDoc(filePath);
    if (!Array.isArray(ocrData)) {
        throw new Error("OCR result malformed: expected an array of page objects.");
    }
    if (ocrData.length === 0) {
        console.log("OCR detected 0 pages. Skipping.");
        return { status: "no_ocr_pages", formName };
    }
    console.log(`📄 OCR pages: ${ocrData.length}`);

    // Extract + Enhance
    const basicFormData = await extractPdfFormData(filePath);
    const enhancedFormData = await LabelEnhancementService.enhanceLabels(basicFormData);

    // Normalize to an array-of-pages
    const fieldsByPage = normalizeFieldsByPages(enhancedFormData?.fieldsByPages);

    // Total field count (across pages)
    const totalFields = fieldsByPage.reduce((acc, arr) => acc + (arr?.length || 0), 0);
    if (totalFields === 0) {
        console.log("No enhanced fields found. Skipping.");
        return { status: "no_fields", formName };
    }

    // Merge OCR with fields, preserving page index
    const mergedByPage = ocrData.map((ocrItem, pageIdx) => {
        const pageFields = (fieldsByPage[pageIdx] || []).map((f, fieldIndex) => ({
            name: f.name,
            position: f.position,
            rules: f.rules,
            datatype: f.type,
            index: fieldIndex, // stable index for the page
        }));
        return {
            page: ocrItem.page ?? pageIdx,
            content: ocrItem.content,
            fields: pageFields,
        };
    });

    // Prepare LLM
    const llm = new ChatOpenAI({
        apiKey: ensureEnv("OPENAI_API_KEY"),
        model: "o3-2025-04-16",
    });
    const llmWithStructure = llm.withStructuredOutput(aiFormRefinementSchema, { strict: true });

    // Per-page refinement with concurrency and guards
    const refinedPages = await Promise.all(
        mergedByPage.map((pageObj, pageIdx) =>
            pageLimit(async () => {
                const pageFields = pageObj.fields || [];
                if (pageFields.length === 0) {
                    // No fields: skip LLM call, return empty page mapping
                    return { page: pageObj.page, ocr: pageObj, fields: [] };
                }

                // Best-effort snapshot (optional). If snapshot fails, still proceed with OCR text only.
                let imageUrl = null;
                try {
                    imageUrl = await snapshotAndUpload(
                        filePath,
                        pageIdx + 1,
                        `snapshots/${sanitizedFormName}-page${pageIdx + 1}`
                    );
                    console.log(`📷 Snapshot page ${pageIdx + 1}: ${imageUrl}`);
                } catch (e) {
                    console.warn(`⚠️ Snapshot failed for page ${pageIdx + 1}: ${e?.message || e}`);
                }

                // Invoke LLM
                const messages = [
                    new SystemMessage(`
You are an expert document labeling agent specialized in IRS and government forms.
You will receive (1) OCR text for a page and (2) the fields on that page with positions and datatypes.
Map each field to the most accurate label and provide a short "whatToFill" hint. 100% coverage required.
- Use nearby OCR text, positional cues, IRS standard structure, and field datatype.
- Do NOT hallucinate labels inconsistent with OCR or standard IRS form patterns.
- If unsure, fallback to positional/heuristic reasoning. 
          `),
                    new SystemMessage(
                        `Forms can be complex; apply spatial and structural reasoning. Do not skip fields.`
                    ),
                    new HumanMessage(`
OCR Content
Page Number: ${pageObj.page + 1}
OCR Text:
${pageObj.content}

Form Fields Metadata (length: ${pageFields.length}):
${JSON.stringify(pageFields, null, 2)}

Expectation: output must contain exactly ${pageFields.length} field entries (one per field by index).
          `),
                ];

                if (imageUrl) {
                    messages.push(
                        new HumanMessage({
                            content: [
                                {
                                    type: "image_url",
                                    image_url: { url: imageUrl },
                                },
                                {
                                    type: "text",
                                    text:
                                        "This is the page image. Combine with OCR text and field metadata to assign precise labels. Ignore any dark-brown 'do not fill' backgrounds if present.",
                                },
                            ],
                        })
                    );
                }

                messages.push(new HumanMessage(`Respond with complete data; do not return an empty array.`));

                const data = await llmWithStructure.invoke(messages);

                if (!data?.fields || data.fields.length === 0) {
                    throw new Error("LLM returned zero fields for a non-empty input page.");
                }

                // Merge model outputs back into fields by matching page-local index
                const labeledFields = pageFields.map((field) => {
                    const aiField = data.fields.find((f) => f.i === field.index);
                    return {
                        ...field,
                        aiLabel: aiField?.accurateFormLabel ?? "void",
                        whatToFill: aiField?.whatToFill ?? "void",
                    };
                });

                return { page: pageObj.page, ocr: pageObj, fields: labeledFields };
            })
        )
    );

    if (!refinedPages || refinedPages.length === 0) {
        throw new Error("No refined page data generated.");
    }

    // Persist to DB
    await storeAutoFormFiller({
        documentName: formName,
        formFieldData: refinedPages,
    });

    completedFormsSet.add(formName);
    console.log(`✅ Saved: ${formName}`);
    return { status: "ok", formName };
}

// ---------- Batch runner ----------
(async function runBatch() {
    const forms = resultIRS; // [{ formPath, name }, ...]
    const results = await Promise.allSettled(
        forms.map((form) =>
            eachFormLimit(async () => {
                const generateFormTemplateWithRetry = wrapWithRetry(generateFormTemplate);
                return await generateFormTemplateWithRetry({
                    relativePath: form.formPath,
                    formName: form.name?.toLowerCase(),
                });
            })
        )
    );

    // Collect failures and successes
    results.forEach((r, i) => {
        const formName = forms[i]?.name?.toLowerCase?.() ?? `index:${i}`;
        if (r.status === "rejected") {
            console.error(`❌ Failed: ${formName}`, r.reason);
            incompleteFormsSet.add(formName);
        } else {
            const val = r.value;
            if (val?.status !== "ok" && val?.status !== "skipped") {
                // Mark non-ok as incomplete for visibility
                incompleteFormsSet.add(formName);
            }
        }
    });

    // Write outputs once (deduped)
    const completedForms = Array.from(completedFormsSet);
    const incompleteForms = Array.from(incompleteFormsSet);

    try {
        fs.writeFileSync(
            path.join(process.cwd(), "generatedForms.json"),
            JSON.stringify(completedForms, null, 2)
        );
        console.log(`📝 generatedForms.json written (${completedForms.length} items)`);
    } catch (e) {
        console.warn("Failed to write generatedForms.json:", e?.message || e);
    }

    try {
        fs.writeFileSync(
            path.join(process.cwd(), "incompleteForms.json"),
            JSON.stringify(incompleteForms, null, 2)
        );
        console.log(`📝 incompleteForms.json written (${incompleteForms.length} items)`);
    } catch (e) {
        console.warn("Failed to write incompleteForms.json:", e?.message || e);
    }

    console.log(
        `🏁 Done. Success/Skipped: ${completedForms.length
        } | Incomplete/Failed: ${incompleteForms.length}`
    );
})().catch((e) => {
    // Top-level catch to avoid unhandled rejections
    console.error("Fatal runner error:", e);
    process.exitCode = 1;
});
