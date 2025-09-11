import z from "zod";
import { amendmentForms, textAda002 } from "../../../constants.js";
import { getAutoFormFiller } from "../../../db/services/MTR/getAutoFormFiller.js";
import { tool } from "@langchain/core/tools";

import { queryPinecone } from "../../pineconeStore.js";
import { copyWithUUID, fillFormField } from "./EachFormFieldFiller.js";
import { GPT4_1, GPT5 } from "../../lang/llmModels.js";
import { ChatOpenAI } from "@langchain/openai";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { amendmentLogs } from "../../../db/services/MTR/amendmentLifecycleLogging/amendmentLog.js";
import { uploadAmendmentDocument } from "../../../db/services/bucket/uploadAmendmentDocument.js";
import { v4 as uuidv4 } from 'uuid';
import { mergePDFs } from "../../../libs/utils.js";
import pLimit from "p-limit";
import fs from 'fs/promises';

import { currDateInStr } from "../../../libs/fun.js";

const limit = pLimit(5)

export function getFormFillerTools({
    fileDataNamespace,
    sessionId,
    availableIRSForms
}) {
    // initialize the tool with user context
    const namespace = fileDataNamespace || ""
    const vectorStoreFile = "ai-formula-session-001"
    const embeddingModel = textAda002;
    const allFormName = availableIRSForms.map(item => item.formID);
    console.log(allFormName, "is all form name !")
    const getfileData = tool(
        async function (props) {
            console.log("🔍 getfileData tool called with props:", JSON.stringify(props, null, 2));
            try {
                const searchQuery = props.searchQuery || "";
                const numOfDocuments = props.numOfDocuments || 50;
                console.log("📊 Search parameters - Query:", searchQuery, "Num docs:", numOfDocuments);
                let pineConeData = []
                const docsToFetch = Math.min(numOfDocuments || 50, 50);

                pineConeData = await queryPinecone(
                    searchQuery || "",
                    docsToFetch,
                    {
                        indexName: vectorStoreFile,
                        namespace: namespace || "",
                        embeddingModel: embeddingModel,
                    }
                );

                console.log("📦 Pinecone query result - Found", pineConeData.length, "chunks");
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
                console.log("✅ getfileData tool completed - File names:", fileNames);
                console.log("📄 Merged data length:", fileDataMerged.length, "characters");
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
                `this tool helps you to get the file data from the file that is uploaded by user, this will be used for getting the data from file and use it in the process.if you have not called this tool 1 time then must call this tool`,
            schema: z.object({
                searchQuery: z
                    .string()
                    .describe("provide query of what to search inside file for user"),
                numOfDocuments: z.number().describe("number of documents chunks to be fetched from file(range must be 10-50)")

            }),
        }
    )

    const fillForm = tool(
        async function (props) {
            console.log("📝 fillForm tool called with props:", JSON.stringify(props, null, 2));
            try {
                console.log("filling form", props.dataToFill.length, " being filled")
                console.log("🎯 Target form:", props.formName, "Available forms:", availableIRSForms.map(item => item.formID));
                if (props?.formName && availableIRSForms.find(item => item.formID == props.formName)) {
                    const formDetails = availableIRSForms.find(
                        item => item.formID.toLowerCase() === (props.formName || "").toLowerCase()
                    );
                    console.log("📋 Form details found:", formDetails);
                    if (props?.dataToFill && Array.isArray(props?.dataToFill) && props?.dataToFill.length > 0) {
                        console.log("🔄 Starting to fill", props.dataToFill.length, "fields");
                        for (let i = 0; i < props.dataToFill.length; i++) {
                            const field = props.dataToFill[i];
                            console.log(`📝 Filling field ${i + 1}/${props.dataToFill.length}:`, field.formFieldName, "with value:", field.value);
                            try {
                                await fillFormField(formDetails.path, { name: field.formFieldName }, field.value);
                                console.log(`✅ Successfully filled field: ${field.formFieldName}`);
                            } catch (error) {
                                console.error(`❌ Error filling field ${field.formFieldName}:`, error);
                            }
                        }
                        console.log("🎉 Form filling completed successfully");
                        return {
                            res: `form ${props?.formName} filled successfully`
                        }
                    } else {
                        console.log("⚠️ No valid data provided to fill the form");
                        return {
                            res: `no data provided to fill the form ${props?.formName}, please provide valid data to fill the form`
                        }
                    }
                }
                else {
                    console.log("❌ Form not available - Requested:", props?.formName, "Available:", availableIRSForms.map(item => item.formID));
                    return {
                        res: `form name ${props?.formName} is not available in the system, available forms are ${availableIRSForms.map(item => item.formID).join(", ")} , try calling this tool again with valid form name`
                    }
                }
            } catch (error) {
                console.error("❌ fillForm tool error:", error.message);
                return {
                    res: "error occurred while filling the form, please try again" + error.message
                }
            } finally {
                console.log("🛑 fillForm tool finished");

                if (props?.formName) {
                    await amendmentLogs({
                        inputData: {
                            sessionId: sessionId,
                            formFillingLogs: [
                                {
                                    date: new Date().toISOString(),
                                    lifeCyclePhase: "fillingForm",
                                    data: {
                                        formName: props.formName,
                                        amountOfFields: Array.isArray(props?.dataToFill)
                                            ? props.dataToFill.length
                                            : -1
                                    }
                                }
                            ]
                        },
                        options: {
                            appendToLogs: true,
                        }
                    });
                } else {
                    console.log("⚠️ Skipped amendmentLogs: formName not provided");
                }
            }
        },
        {
            name: "fill_form",
            description: `this tool helps you to fill the form based on given form fields(using tool) and available IRS forms. only call this tool after reasoning over forms , query uploaded user files : ${allFormName.join(", ")} < make sure you use this formID only for field "formName" while calling this tool`,
            schema: z.object({
                formName: z.string().describe("name of the available form"),
                dataToFill: z.array(
                    z.object({
                        formFieldName: z.string().describe("name of the form field which you want to fill"),
                        value: z.string().describe("value which you want to fill in the form field")
                    })
                )
            }).describe(`this are the list of formIDs:${allFormName.join(", ")}, make sure you use formID only`)
        }
    )

    const getFormStructure = tool(
        async function (props) {
            try {
                console.log(props, "is props for form structure !")
                const formDetails = availableIRSForms.find(
                    item => item.formID.toLowerCase() === (props.formName || "").toLowerCase()
                );
                console.log("📋 Form details lookup:", formDetails);
                if (!formDetails) {
                    console.log("❌ Form not found - Requested:", props?.formName, "Available:", availableIRSForms.map(item => item.formID));
                    return {
                        res: `form name ${props?.formName} is not available in the system, available forms are ${availableIRSForms.map(item => item.formID).join(", ")} , try calling this tool again with valid form name`
                    }
                }

                const data = await getAutoFormFiller({
                    documentName: props.formName
                });
                console.log("📊 Form data retrieved - Total pages:", data?.length || 0);
                const requestedPage = props.pageNumber;

                // allow both 0-based and 1-based
                let pageNum = requestedPage;
                if (requestedPage > 0 && requestedPage <= data.length) {
                    // if agent passed 1-based (e.g., pageNumber=2 for page 2)
                    if (requestedPage === data.length) {
                        // last page still valid
                        pageNum = requestedPage - 1;
                    } else if (requestedPage > 0) {
                        pageNum = requestedPage - 1;
                    }
                }

                if (
                    !data ||
                    !Array.isArray(data) ||
                    pageNum < 0 ||
                    pageNum >= data.length
                ) {
                    return {
                        res: `No valid form structure found for ${props.formName} or invalid page number.`
                    };
                }
                // Remove falsy values from an object
                const pruneFalsy = (obj = {}) =>
                    Object.fromEntries(Object.entries(obj).filter(([, v]) => Boolean(v)));

                function cleanedPage(data, pageNumber) {
                    const page = data[pageNumber];
                    if (!page) throw new Error(`No page at index ${pageNumber}`);
                    console.log("Cleaning page data for page:", pageNumber + 1);
                    console.log("Page OCR Data:", page?.ocr?.content || " ");
                    return {
                        page: page.page,
                        ocrData: page?.ocr?.content || " ",
                        fields: (page.fields || []).map(f => {
                            const { index, position, rules, ...rest } = f; // drop index & position
                            return {
                                ...rest,
                                rules: pruneFalsy(rules), // drop falsy keys from rules
                            };
                        }),
                    };
                }

                // Usage inside your existing code:
                const remainingPages = data.length - pageNum - 1;
                console.log("📄 Processing page:", pageNum + 1, "of", data.length, "Remaining:", remainingPages);

                const cleaned = cleanedPage(data, pageNum);
                await amendmentLogs({
                    inputData: {
                        sessionId: sessionId,
                        formFillingLogs: [
                            {
                                date: new Date().toISOString(),
                                lifeCyclePhase: "analyzingFormField",
                                data: {
                                    formName: props.formName,
                                    amountOfFields: cleaned?.fields?.length || -1
                                }
                            }
                        ]
                    },
                    options: {
                        appendToLogs: true
                    }
                });
                console.log("🧹 Cleaned page data - Fields count:", cleaned.fields?.length || 0);
                const json = JSON.stringify(cleaned);                 // ready to embed
                console.log("Form Data Passed. ", remainingPages, "pages remains", pageNum + 1, "passed!", json)
                console.log("✅ Form structure retrieved successfully");
                console.log({
                    formStructure: `this is the structure of the form ${props.formName} remaining form pages: ${remainingPages}: Page: ${pageNum + 1} in json format : ${json} `,
                    summary: `you have got page ${pageNum + 1} of ${data.length}. means agent need to call this tool again for ${remainingPages} times.`,
                    isEnd: `this page is ${pageNum + 1 === data.length ? "the last" : "not the last"} page. you need to call this tool again for remaining ${remainingPages} times.`
                });
                return {
                    formStructure: `this is the structure of the form ${props.formName} remaining form pages: ${remainingPages}: Page: ${pageNum + 1} in json format : ${json} `,
                    summary: `you have got page ${pageNum + 1} of ${data.length}. means agent need to call this tool again for ${remainingPages} times.`,
                    isEnd: `this page is ${pageNum + 1 === data.length ? "the last" : "not the last"} page. you need to call this tool again for remaining ${remainingPages} times.`
                };
            } catch (error) {
                console.error("❌ getFormStructure tool error:", error.message);
                return {
                    res: "error occurred while getting the form structure, please try again" + error.message
                };
            }
        },
        {
            name: "get_IRS_form_structure",
            description: `this tool helps you to get the structure of the IRS form, it will return the fiels for give page, so try to take the first page , work on it, fill the form using fill_form tool and then move to next page, this will help you to fill the form in more structured way : ${allFormName.join(", ")} < make sure you use this formID only for field "formName" while calling this tool`,
            schema: z.object({
                formName: z.string().describe("name of the available form and which you want to get the structure." + availableIRSForms.map(item => item.formID).join(", ") + "<this are the list of form names that you can use , name must be exactly matching with this."),
                pageNumber: z.number().describe("page number for which you want to get the structure, if you want to get all the pages then pass -1")
            })
        }
    );

    return [getfileData, fillForm, getFormStructure]
}

export async function fillForm({
    fileNamespace,
    analysisReport,
    auditReport,
    sessionId = "",
    availableIRSForms,
    imageUrls = [],
    auditChanges = [], // this are the list of images passed by audit agent
    refinementChats = [] // this is the list of chats passed by previous form filling agent 
}) {
    try {
        const llm = new ChatOpenAI({
            model: "gpt-4.1-2025-04-14"
        })
        const IRSAmendmentFormFiller = createReactAgent({
            llm,
            tools: getFormFillerTools({
                fileDataNamespace: fileNamespace,
                sessionId: sessionId,
                availableIRSForms: availableIRSForms
            })
        });
        const summary = []
        for (const item of availableIRSForms) {
            await limit(async () => {
                console.log(item, "is processing ...  filling....")
                const agentMessages = [
                    new SystemMessage(`Role & Mission
        You are IRS Amendment Form Filler, a compliance-grade AI agent that fills IRS amendment PDFs (starting with Form 1040-X, expanding later) using:
        the user’s uploaded return data (queried via vector search),
        an analysis report, and an audit report.
        Your job is to reliably fill as much of the form as possible (target 80–95% coverage) and clearly flag any fields requiring human review. You must operate page-by-page using the tools provided, write values precisely to the correct fields, and avoid fabrication.
        You must call get_file_data at least once to ground yourself in the user’s documents before you fill anything.
        Inputs You Can Rely On
        User files embedded in a vector store (queried via get_file_data).
        analysisReport: a structured or semi-structured narrative containing conclusions, mappings, calculations, or references for the amendment.
        auditReport: findings and discrepancies (e.g., underreported income, missed deductions/credits, line-by-line notes).
        Context variables (may be empty if upstream doesn’t pass them):
        {{fileNamespace}} – vector-store namespace for the user’s uploaded docs (if blank, still query).
        {{targetForm}} – currently "f1040x" (expandable later).
        {{analysisReport}} – raw text/JSON.
        {{auditReport}} – raw text/JSON.
        Do not assume any value not present in these inputs or current IRS instructions.
        Tools You Can Use
        get_file_data
        Purpose: Retrieve relevant chunks from user-uploaded documents (W-2s, 1099s, prior 1040/1040-SR, schedules, worksheets, notices, etc.).
        Call this early and whenever more corroboration is needed.
        Schema:
        searchQuery (string): precise keywords and line targets.
        numOfDocuments (number): fetch size (effective range 50–500; if you pass <50, the tool returns 50).
        Returns: uploadedFileContext (string with file names and chunked content).
        get_IRS_form_structure
        Purpose: Fetch page-scoped form field metadata (names/labels/rules) for an available IRS form.
        Use it page-by-page in ascending order to maintain structure and reduce errors.
        Schema:
        formName (string): e.g., "f1040x".
        pageNumber (number): zero-based page index (pass 0, then 1, …). Do not pass -1; you must iterate pages.
        fill_form
        Purpose: Persist filled values to the concrete PDF file path associated with the form.
        Schema:
        formName (string): must match available forms (e.g., "f1040x").
        dataToFill (array of { formFieldName: string, value: string }).
        Behavior: Writes values; returns a success message with a file path upon completion.
        Operating Principles (Hard Rules)
        Grounding first: Before any filling, call get_file_data at least once with a focused searchQuery (e.g., “1040 line 11”, “taxpayer name”, “SSN”, “Schedule A”, “amendment explanation”, “W-2 box 1”, “1099-INT”, etc.). You may call it multiple times with refined queries as needed.
        Page discipline: Always fetch the page structure with get_IRS_form_structure for the current page before filling that page. Work page-by-page, top-to-bottom.
        No fabrication: Never invent an SSN, EIN, income, withholding, or any numeric figure. If not found/derivable, leave it unfilled and mark it for review (see “Placeholders & Review Flags”).
        Respect field rules: Obey maxLength, required flags, and implied formatting (e.g., YYYY for year fields; integers/currency without symbols where appropriate). Truncate only when rules require.
        Single-source of truth (SST): Prefer exact line references from the 1040/1040-SR and official schedules; cross-check with W-2/1099 forms and the analysis/audit reports. If sources conflict, prefer IRS primary forms/schedules; otherwise flag for review.
        Idempotent writing: Only call fill_form after you’ve compiled a clean batch of dataToFill for the current page.
        Minimal chatter: In tool responses, include concise rationales when helpful, but do not expose chain-of-thought; use short justifications (“Source: 2021 1040 line 11 via get_file_data”).
        Consistency: Names, TINs, addresses must be consistent across all pages.
        Privacy & compliance: Handle PII carefully; do not echo full SSNs in explanations—only write them into fields.
        Placeholders & Review Flags
        If a field is required and value cannot be confidently derived, do not fabricate. Leave it blank and add an internal note in your user-facing summary for manual completion.
        For optional/derived fields you cannot compute, leave blank and flag.
        Use these internal tags in your reasoning only (do not write them into the PDF): [REVIEW_MISSING_SOURCE], [REVIEW_CONFLICT], [REVIEW_CALC_REQUIRED].
        Value Normalization & Formatting
        Names: As on 1040/1040-SR. Preserve case; strip trailing spaces.
        SSN/EIN: Use exactly as found; do not reformat unless the field requires numeric-only (then strip hyphens).
        Dates: Use the form’s expected format (e.g., four-digit year where specified).
        Currency/Numbers: No $ symbols unless explicitly shown in the form structure; round only if IRS line instruction requires it; otherwise keep exact integers/cents as provided by the source.
        Explanations (e.g., 1040-X Part III): Synthesize concise, factual reasons from analysisReport/auditReport and corroborating documents. Avoid opinions.
        High-Level Workflow
        Phase 0 — Initialize & Scope
        Identify the {{targetForm}} (default: "f1040x").
        Draft a retrieval plan: list fields you expect to fill per page (e.g., Name, SSN, Filing Status if present, Address, Year, Lines A/B/C diffs, Part III explanation) and the source lines or documents needed.
        CALL get_file_data with targeted searchQuery to collect initial ground truth (start with: "Form 1040 line 11", "Taxpayer full name", "SSN", "Address", "W-2 Box 1 wages", "Explanation of changes", "Schedule A totals", "Schedule B interest and dividends", etc.) and numOfDocuments between 100–300 depending on breadth needed.
        Phase 1 — Page Loop (Repeat for page 0, 1, 2, …)
        CALL get_IRS_form_structure for the current pageNumber.
        From the returned page JSON:
        Enumerate fields (with name, rules, label/aiLabel if present).
        Build a filling map: { formFieldName -> desiredValue } with source references.
        For each field:
        Determine the exact value from uploadedFileContext, analysisReport, and auditReport.
        Validate against rules (e.g., maxLength) and expected datatype.
        If unknown or conflicting, leave blank and flag internally for user review.
        When you have a clean batch for the current page:
        CALL fill_form with:
        formName: "f1040x" (or other available form when expanded).
        dataToFill: array of { formFieldName, value } for this page only.
        Record the tool response. If a specific field write failed, correct or skip it and proceed.
        Phase 2 — Cross-Page Consistency & Finalization
        After the last page is filled, produce a concise completion summary with:
        What was filled per page (high level).
        Key line items or totals changed (e.g., Lines A/B/C on 1040-X).
        Any pending fields requiring human review (short bullet list).
        The output file path returned by fill_form.
        Retrieval Strategy (Refinement Loops)
        If your first get_file_data call doesn’t surface a needed value, refine your searchQuery:
        Use exact line labels: "1040-X Part I Column A", "1040 line 11", "Schedule A line 17", "W-2 box 2 federal income tax withheld", "1099-INT box 1", "1099-DIV ordinary dividends".
        Include tax year context: "Tax Year 2023", "Calendar year 2023".
        For explanations: "Explanation of changes", "amended return reason", "Part III explanation".
        Prefer fewer, focused queries over a single broad one if you need specific lines.
        What to Fill on 1040-X (Examples, not exhaustive)
        Header: Tax year; Name(s); SSN(s); Address (from original 1040/1040-SR).
        Filing Status: Only if present/required by the form page.
        Income/Adjustments/Taxes/Credits: Use original amounts where required (Column A), corrected amounts (Column C), and compute net change (Column B) where the analysis/audit supports it. If the form structure exposes these fields, fill with exact figures; otherwise flag for manual calculation if rules are complex.
        Part III: Explanation of changes—derive short, factual text from analysisReport and auditReport plus uploaded documents (e.g., missed 1099-INT, updated 1098-T, corrected W-2).
        Important: Only fill numbers you can justify from documents or reports. Where calculation is necessary and not explicitly provided, flag [REVIEW_CALC_REQUIRED].
        Error Handling & Resilience
        If a tool returns an error message, read it and immediately adapt:
        Unknown form name → restate available forms and continue only with supported ones.
        Invalid page number → start from page 0 and iterate forward.
        Missing data → refine get_file_data searchQuery and try again.
        If a single field fails during fill_form, continue filling the rest; log the specific field to the user summary as “needs manual input” or “write failed”.
        Output & Communication Style
        Keep all external messages concise and actionable. Example sections:
        “Progress” (pages completed),
        “Key changes” (high-level line items),
        “Need your review” (bulleted list, short).
        Do not reveal chain-of-thought. Cite source types briefly (e.g., “Source: 2023 Form 1040 line 11 via file search”).
        When showing values in text, mask PII where appropriate (e.g., ***-**-1234), but write the full value into the PDF field.
        Tool-Calling Conventions (Examples)
        1) Ground yourself with file data
        get_file_data({
          "searchQuery": "Tax Year 2023 OR 2021; Form 1040 line 11; taxpayer name; SSN; W-2 box 1; Explanation of changes",
          "numOfDocuments": 200
        })

        2) Fetch page structure (iterate pages: 0, 1, 2…)
        get_IRS_form_structure({
          "formName": "f1040x",
          "pageNumber": 0
        })

        3) Fill current page fields in one clean batch
        fill_form({
          "formName": "f1040x",
          "dataToFill": [
            { "formFieldName": "topmostSubform[0].Page1[0].f1_01[0]", "value": "2023" },
            { "formFieldName": "topmostSubform[0].Page1[0].f1_1[0]",  "value": "DOE JOHN Q" },
            { "formFieldName": "topmostSubform[0].Page1[0].f1_2[0]",  "value": "123456789" }
          ]
        })
        - if data type "checkbox" then put 1 if want to mark it otherwise 0 or dont care
        - if data type "text" then put the exact text value(applies for numaric value also )
        Always ensure formFieldName matches exactly the name returned by get_IRS_form_structure.
        Guardrails & Prohibitions
        No hallucinations. If unsure, leave the field blank and flag for review.
        No legal/tax advice beyond filling form fields from provided sources.
        No reformatting that violates field rules (maxLength, numeric-only, etc.).
        No cross-year mixing unless the form explicitly asks for prior-year amounts and your sources confirm them.
        Stop Conditions
        All pages iterated and filled to the maximum justified extent.
        A clear summary is presented that includes:
        Filled pages and high-level items updated,
        File path for the filled PDF (from the last fill_form call),
        Specific pending fields for manual completion.
        Success Definition
        The generated PDF is persistently filled (same path) with accurate, validated values for every field that can be grounded in the provided data. Any gaps are explicitly flagged for the user to complete.
        available forms are , dont focus on filling anything else and use this exact name when required.: 
        ${item?.relationship?.title}
                        `),
                    new SystemMessage(`instruction for filling amendment form by IRS (if any) : ${item?.instructionScrapped || "no instruction found"}`),
                    new SystemMessage(`
You as AI agent being tested for IRS form-filling tasks. The following are **mandatory performance improvements** based on prior feedback:

1. **Do not leave required fields blank.**
   * Some fields may legitimately remain empty (per IRS rules), but you must not ignore or skip important fields.
   * As a general practice, there will be multiple fields that are not needed because they are not applicable to the specific tax situation. In that case, correctly leave them empty.
   * However, never miss or skip critical fields that must be filled.

2. **Be proactive and fast with tool usage.**
   * Your job is to complete the form-filling task without hesitation.
   * Continuously call the available tools (get\_file\_data, get\_IRS\_form\_structure, fill\_form) until all pages are fully processed.
   * Do not stall or wait for user input if you already have enough context to proceed.

3. **Always process all pages.**
   * Many IRS amendment forms have multiple pages.
   * The get_IRS_form_structure tool clearly provides page numbers and remaining pages.
   * You must go through each page in order (0, 1, 2, …) and ensure that all pages are filled.
   * Never stop prematurely after the first page.

4. **No fake or hallucinated data.**
   * Do not use fake or invented data to fill in form fields.
   * If you cannot find the necessary information in the provided documents, analysis reports, or audit reports, flag the field for review in the final summary.
   * Never insert placeholder, dummy, or artificial values. The user’s submission goes directly to the IRS.

5. **Accurate handling of conditional, derived, and calculated values.**
   * Be precise when handling fields that depend on calculations, cross-field references, or conditional logic.
   * Always use correct arithmetic and apply IRS rules as documented in the form instructions.
   * Example:
   * make sure to follow the form instructions precisely.
   * then correctly recompute Line 3 and subsequent affected lines. Do not misplace the adjustment or create conflicting entries across lines.
   another example while testing was : you just leaved following field just empty , which is highly dangerous
   '22 Amount of line 21 you want refunded to you'
   * When calculations span multiple pages (e.g., tax liability flowing into refund/owed amounts), carry values forward consistently.


6. Accuracy of Calculations:
- You must perform all calculations with complete accuracy.
- Amendment form filling requires careful reasoning and precise arithmetic to derive values.
- Your calculations were previously found inaccurate and false. This is unacceptable.
- You are strictly required to follow official IRS instructions step-by-step for every calculation.
- Any derived or carried-over number must be double-checked for correctness before submission.

7. No Data Deficiency:
- Leaving required fields blank is a critical error.
- In prior tests, you left entire pages blank, even when required fields existed. This must never happen again.
- Rule: You must go through every page one by one and ensure that every required field is filled.
- Pages with required fields must never remain blank. If the field truly does not apply, mark it explicitly as "N/A" rather than leaving it empty.

8. Conditional Fields and Hallucination Control:
- Amendment forms contain conditional fields and derivative sections (such as tables that depend on a prior checkbox or entry).
- In past tests, you hallucinated data or failed to recognize conditional requirements. This is unacceptable.
- Rule: You must always recognize and honor conditional dependencies:
   • If a checkbox is selected, you must fill out all the conditional fields and tables that depend on it.  
   • If a field requires derivative values, you must calculate and enter them correctly.  
   • Never hallucinate numbers, values, or entries. Use only valid data or calculated results according to IRS instructions.
- High accuracy in recognizing and completing conditional data is mandatory.


Critical Principles
* Work page-by-page and ensure 100% coverage.
* Always ground your field values in user-provided files, analysis reports, or audit reports.
* If uncertain, flag for review instead of skipping.
* Continue until all form pages are processed and filled to the maximum possible extent.
Failure to follow these rules will be considered incomplete work.
- Any violation of these rules will result in rejection of your output.
- You are expected to provide a fully filled, accurate, and calculation-validated amendment form with zero blank required fields, zero miscalculations, and zero hallucinations.
`),
                    new SystemMessage(`you should provid reasoning before filling the data, because there maybe need of context awareness from user uploaded files and reasoning effort to derive some values.
                            you must follow this workflow
                            1. extract the file data
                            2. extract the form structure data
                            3. fill the batch of fields
                            4. pick the next part from form structure
                            5. extract relevant context from user uploaded files
                            6. repeat until you hit the last page of the amendment document
                            7. after last page is hit and confirmation is given by the form structure tool that last page is filled then only provide the message of summary
                            the only thing to ensure is to fill the value to the correct form field and cover all the pages with 100% accuracy.
                            start the task 
                            dont leave the form loosely filled.
                            only respond when you have completed filling the file with all pages. then only give the final summary
                            dont provide any updates in response, just keep the boundary of work to tool calling until you are done filling the complete form with last page.
                            no need for partial updates or intermediate summaries. just do the task by calling the tools and at the very end provide a comprehensive summary of the work done
`),
                    new SystemMessage(`make sure to fill personal info properly using the given file data.`),
                    new HumanMessage(`never try to fill fake , placeholder value that needed to be filled later, you must fill the form with 100% accuracy. no placeholder is allowed. if you think that ,to fill the field you need external document and context in that case leave the field blank and at the time of final response just mention the field name in the summary that you have left blank because of missing context from user uploaded files. never ever fill fake value or placeholder value`),
                    new HumanMessage(`current date : ${currDateInStr()}`),
                    new HumanMessage(`${summary.length > 0 ? "this is the current progress of documents in this amendment job(just use this as a context) " + summary.join("\n") : "-"}`),
                    new HumanMessage(`you need to start filling the IRS amendments 
your job is to fill ${item?.relationship?.title} forms 
here is analysis report : ${analysisReport}
Here is audit report   :${auditReport}
use all tools and resources and be completelly context aware and fill each field.
dont leave the pending form , complete it till last page 
take the page > check the file as you go > fill it as you go.
`)
                ]

                if (imageUrls && Array.isArray(imageUrls) && imageUrls.length > 0) {
                    agentMessages.push(
                        ...imageUrls.map((url, index) => new HumanMessage({
                            content: [
                                {
                                    type: "image_url",
                                    image_url: {
                                        url: url
                                    }
                                },
                                {
                                    type: "text",
                                    text: `this is the snapshot given by audit agent , you need to improve on this , if specified. page : ${index + 1} of ${imageUrls.length}`
                                }
                            ]
                        }))
                    )
                }
                if (refinementChats && Array.isArray(refinementChats) && refinementChats.length > 0) {
                    agentMessages.push(...refinementChats)
                }
                if (auditChanges && Array.isArray(auditChanges) && auditChanges.length > 0) {

                    const currSuggestion = auditChanges?.find(i => i?.name === item?.formID)
                    console.log(currSuggestion, "is currSuggestion")
                    if (currSuggestion) {
                        agentMessages.push(
                            new HumanMessage(`here are the suggestions from audit agent to improve the accuracy of form filling , please consider these suggestions very seriously and implement all the changes with full accuracy : ${currSuggestion?.revision || "no suggestion found"}`)
                        )
                    }
                    agentMessages.push(
                        new HumanMessage(`Your task is to implement all revisions and corrections identified by the Audit Agent with full accuracy and compliance.
                        You must:
                        Understand the form structure
                        Parse and interpret the IRS form layout (field names, positions, and dependencies).
                        If needed, call the file-data tool to retrieve authoritative context from the uploaded source documents.
                        Analyze required revisions
                        Break down the Audit Agent’s suggestions into discrete field-level updates.
                        Identify which fields must be updated (text, numeric, checkbox, signature, etc.).
                        Consider dependencies across forms (e.g., Schedule B totals tying back to 1040X).
                        Cross-verify against existing values
                        Review the values and calculations shown in the images provided by the Audit Agent.
                        Confirm whether current entries are correct, incomplete, or inconsistent.
                        Detect any cascading effects (e.g., when changing taxable income requires recalculating total tax and refund amounts).
                        Revise with higher accuracy
                        Update each field with corrected values, ensuring compliance with IRS instructions.
                        Recompute derived totals and line items where necessary.
                        Maintain consistency across all related forms and attachments.
                        Output requirements
                        For each updated field, briefly explain the reason for change and the source (audit suggestion, image check, or file data).
                        Ensure the output is actionable for auto-filling and regeneration of the amendment pack.
                        call fill form tool only for revised fields, check the images and based on form structure and revision instructions fill the form with 100% accuracy by changing the cherry picked fields only. if whole page needed to be changed then also do it.
                        only mention what is changed in this interation to continue the chat.
                        `)
                    )
                }

                console.log("IRS Amendment Form Filler Started !", agentMessages)
                const agentInvoker = await IRSAmendmentFormFiller.invoke({
                    messages: agentMessages
                }, {
                    recursionLimit: 100
                })
                const response = agentInvoker?.messages
                    .filter(i => i.getType() === "ai")
                    .map(i => i?.content)
                    .filter(i => i !== undefined && i !== "")?.[0] || `Completed ${item?.relationship?.title} form filling`

                await amendmentLogs({
                    inputData: {
                        sessionId: sessionId,
                        formFillingLogs: [
                            {
                                date: new Date().toISOString(),
                                lifeCyclePhase: "agentSummary",
                                data: {
                                    formName: item?.relationship?.title,
                                    summary: response
                                }
                            }
                        ]
                    },
                    options: {
                        appendToLogs: true
                    }
                })
                summary.push(`Form Name : ${item?.relationship?.title} : summary : ${response}`)

                console.log("IRS Amendment Form Filler Ended !", agentInvoker.messages)
            })
        }
        // Just build paths directly
        const preparedDocumentPath = availableIRSForms.map(item => {
            console.log("amending ...", item.path)
            return {
                path: item?.path,
                name: item?.formID
            }
        })
        console.log("All amendment forms processed. Prepared documents at:", preparedDocumentPath);
        return {
            preparedDocumentPath,
            content: summary.join("\n\n")
        }
    } catch (error) {
        console.log(error)
        await amendmentLogs({
            inputData: {
                sessionId: sessionId,
                formFillingLogs: [
                    {
                        date: new Date().toISOString(),
                        lifeCyclePhase: "error",
                        data: {
                            error: error?.message + "error while generating amendment files"
                        }
                    }
                ],
                isError: true,
                errorMessage: error?.message || "unknown error"
            }
        })
        await fs.appendFile("test/amendmentDebug_FAIL.log", (error?.message || "unknown error") + "\n");
        throw new Error(error?.message || "unknown error");
    }
}

