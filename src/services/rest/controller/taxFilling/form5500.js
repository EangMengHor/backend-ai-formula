import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { openaiLLm } from "../../../lang/llms.js";
import { GPT4_1, GPT5 } from "../../../lang/llmModels.js";
import { tool } from "@langchain/core/tools";
import z from "zod";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { queryPinecone } from "../../../pineconeStore.js";
import { fileDataVector, textAda002 } from "../../../../constants.js";
import { Calculator } from "@langchain/community/tools/calculator";
import { getFileNameBySessionId } from "../../../../db/services/getFileNameBySessionId.js";
import { getFileOfChat } from "../../../../db/services/getFilesOfChat.js";
import { downloadIRSForm } from "../../../../db/services/bucket/downloadIRSForm.js";
import { getFormField } from "../../../../db/services/taxFilling/getFormField.js";
import { fillFormField } from "../../../amendments/aiFiller/EachFormFieldFiller.js";
import { sanitizeFileName } from "../../../../libs/utils.js";
import { uploadGenerateDocument } from "../../../../db/services/bucket/uploadGeneratedDocument.js";
import { updateFileUrlAndReview } from "../../../../db/services/DOLForm/updateFileUrlAndReview.js";
import { updateErrorStatus } from "../../../../db/services/DOLForm/updateErrorStatus.js";
import fs from "fs";
import path from "path";
import { taxfillingdocument } from "../../../../db/services/bucket/bucketNames.js";
import { deductCredit } from "../../../mtr/deductCredit.js";

const userFormData = [
    {
        "formRequest": "Plan Document (PDF)",
        "formDescription": "Defines the core structure of the plan such as plan type, funding method, eligibility, and benefits.",
        "fieldsToAskIfNotUploaded": [
            {
                "label": "Plan Name",
                "description": "Official name of the benefit plan.",
                "type": "text",
                "required": true
            },
            {
                "label": "Plan Type",
                "description": "Type of plan such as 401(k), DB, welfare, etc.",
                "type": "select",
                "required": true,
                "options": [
                    { "value": "401k", "label": "401(k)" },
                    { "value": "403b", "label": "403(b)" },
                    { "value": "defined_benefit", "label": "Defined Benefit (DB)" },
                    { "value": "profit_sharing", "label": "Profit Sharing" },
                    { "value": "esop", "label": "ESOP" },
                    { "value": "welfare", "label": "Welfare Plan" },
                    { "value": "other", "label": "Other" }
                ]
            },
            {
                "label": "Funding Arrangement",
                "description": "How the plan is funded (Insurance, Trust, General Assets).",
                "type": "select",
                "required": true,
                "options": [
                    { "value": "insurance", "label": "Insurance" },
                    { "value": "trust", "label": "Trust" },
                    { "value": "general_assets", "label": "General Assets" }
                ]
            },
            {
                "label": "Benefit Arrangement",
                "description": "Method of providing benefits.",
                "type": "select",
                "required": true,
                "options": [
                    { "value": "insurance", "label": "Insurance" },
                    { "value": "trust", "label": "Trust" },
                    { "value": "general_assets", "label": "General Assets" }
                ]
            }
        ]
    },
    {
        "formRequest": "Adoption Agreement (PDF)",
        "formDescription": "Contains the official setup of the plan including sponsor data, plan number, eligibility, vesting, and contribution definitions.",
        "fieldsToAskIfNotUploaded": [
            {
                "label": "Plan Number",
                "description": "3-digit plan number assigned by the sponsor.",
                "type": "number",
                "required": true,
                "minLength": 3,
                "maxLength": 3
            },
            {
                "label": "Sponsor Name",
                "description": "Legal name of the employer sponsoring the plan.",
                "type": "text",
                "required": true
            },
            {
                "label": "Sponsor EIN",
                "description": "Employer Identification Number.",
                "type": "text",
                "required": true,
                "pattern": "^[0-9]{2}-[0-9]{7}$",
                "placeholder": "XX-XXXXXXX"
            },
            {
                "label": "Eligibility Rules",
                "description": "Conditions for employee participation.",
                "type": "textarea",
                "required": true
            },
            {
                "label": "Contribution Types",
                "description": "Types of contributions allowed (employee deferrals, employer match, profit sharing).",
                "type": "textarea",
                "required": true
            }
        ]
    },
    {
        "formRequest": "Plan Amendments (PDF)",
        "formDescription": "Shows modifications to plan design or operations during the year.",
        "fieldsToAskIfNotUploaded": [
            {
                "label": "Amendment Effective Dates",
                "description": "Date when the amendment became effective.",
                "type": "date",
                "required": true
            },
            {
                "label": "Amendment Details",
                "description": "Summary of changes introduced by the amendment.",
                "type": "textarea",
                "required": true
            }
        ]
    },
    {
        "formRequest": "Prior Year Form 5500 (PDF)",
        "formDescription": "Provides historical plan information used to prefill sponsor and admin data.",
        "fieldsToAskIfNotUploaded": [
            {
                "label": "Sponsor Name",
                "description": "Employer name as reported last year.",
                "type": "text",
                "required": true
            },
            {
                "label": "Sponsor EIN",
                "description": "Employer identification number.",
                "type": "text",
                "required": true,
                "pattern": "^[0-9]{2}-[0-9]{7}$",
                "placeholder": "XX-XXXXXXX"
            },
            {
                "label": "Sponsor Address",
                "description": "Mailing address of the plan sponsor.",
                "type": "textarea",
                "required": true
            },
            {
                "label": "Administrator Name",
                "description": "Name of the plan administrator.",
                "type": "text",
                "required": true
            },
            {
                "label": "Administrator Address",
                "description": "Address of the plan administrator.",
                "type": "textarea",
                "required": true
            },
            {
                "label": "Plan Number",
                "description": "3-digit plan number.",
                "type": "number",
                "required": true,
                "minLength": 3,
                "maxLength": 3
            }
        ]
    },
    {
        "formRequest": "Trust/Custodial Annual Statement (PDF)",
        "formDescription": "Shows financial balances of plan assets at the beginning and end of the reporting year.",
        "fieldsToAskIfNotUploaded": [
            {
                "label": "Assets at Beginning of Year",
                "description": "Total plan assets at the start of the plan year.",
                "type": "number",
                "required": true,
                "min": 0,
                "prefix": "$"
            },
            {
                "label": "Assets at End of Year",
                "description": "Total plan assets at the end of the plan year.",
                "type": "number",
                "required": true,
                "min": 0,
                "prefix": "$"
            },
            {
                "label": "Liabilities",
                "description": "Total plan liabilities.",
                "type": "number",
                "required": true,
                "min": 0,
                "prefix": "$"
            }
        ]
    },
    {
        "formRequest": "Financial Transaction Summary (PDF)",
        "formDescription": "Provides detailed yearly financial activity including contributions, benefits, expenses, and gains/losses.",
        "fieldsToAskIfNotUploaded": [
            {
                "label": "Employer Contributions",
                "description": "Total employer contributions for the year.",
                "type": "number",
                "required": true,
                "min": 0,
                "prefix": "$"
            },
            {
                "label": "Participant Contributions",
                "description": "Total participant deferrals for the year.",
                "type": "number",
                "required": true,
                "min": 0,
                "prefix": "$"
            },
            {
                "label": "Benefits Paid",
                "description": "Total benefit distributions.",
                "type": "number",
                "required": true,
                "min": 0,
                "prefix": "$"
            },
            {
                "label": "Administrative Expenses",
                "description": "Total plan administrative expenses.",
                "type": "number",
                "required": true,
                "min": 0,
                "prefix": "$"
            },
            {
                "label": "Investment Income",
                "description": "Income from investments including interest, dividends, and realized gains.",
                "type": "number",
                "required": true,
                "min": 0,
                "prefix": "$"
            }
        ]
    },
    {
        "formRequest": "Payroll Contribution Reports (PDF/CSV)",
        "formDescription": "Provides exact contribution amounts from employees and employer.",
        "fieldsToAskIfNotUploaded": [
            {
                "label": "Participant Contributions",
                "description": "Total employee contributions.",
                "type": "number",
                "required": true,
                "min": 0,
                "prefix": "$"
            },
            {
                "label": "Employer Contributions",
                "description": "Total employer contributions.",
                "type": "number",
                "required": true,
                "min": 0,
                "prefix": "$"
            }
        ]
    },
    {
        "formRequest": "Participant Census File (PDF/CSV)",
        "formDescription": "List of participants with employment status and eligibility.",
        "fieldsToAskIfNotUploaded": [
            {
                "label": "Participants at Beginning of Year",
                "description": "Total number of participants at the start of year.",
                "type": "number",
                "required": true,
                "min": 0
            },
            {
                "label": "Participants at End of Year",
                "description": "Total number of participants at the end of year.",
                "type": "number",
                "required": true,
                "min": 0
            },
            {
                "label": "Active Participants",
                "description": "Number of participants currently employed and eligible.",
                "type": "number",
                "required": true,
                "min": 0
            },
            {
                "label": "Terminated Participants",
                "description": "Number of employees who terminated during the year.",
                "type": "number",
                "required": true,
                "min": 0
            }
        ]
    },
    {
        "formRequest": "Deferred Vested Participant Report (PDF/CSV)",
        "formDescription": "List of terminated employees who have vested benefits to report to the IRS.",
        "fieldsToAskIfNotUploaded": [
            {
                "label": "Deferred Vested Participants",
                "description": "Names, last 4 SSN digits, and vested benefit amounts.",
                "type": "textarea",
                "required": false,
                "placeholder": "Enter participant details, one per line"
            }
        ]
    },
    {
        "formRequest": "Insurance Carrier Schedule A Statement (PDF)",
        "formDescription": "Official insurance report needed for Schedule A.",
        "fieldsToAskIfNotUploaded": [
            {
                "label": "Insurance Contracts",
                "description": "Carrier, policy numbers, premiums, commissions.",
                "type": "textarea",
                "required": false,
                "placeholder": "Enter insurance contract details"
            }
        ]
    },
    {
        "formRequest": "Service Provider Fee Disclosure 408(b)(2) (PDF)",
        "formDescription": "Service provider compensation disclosure used for Schedule C.",
        "fieldsToAskIfNotUploaded": [
            {
                "label": "Service Providers",
                "description": "Providers receiving compensation of $5,000 or more.",
                "type": "textarea",
                "required": false,
                "placeholder": "List service providers and their compensation"
            }
        ]
    },
    {
        "formRequest": "DFE Annual Statements (PDF)",
        "formDescription": "For plans investing in DFEs like Master Trusts and CCTs.",
        "fieldsToAskIfNotUploaded": [
            {
                "label": "DFE Participation",
                "description": "Details of each Direct Filing Entity.",
                "type": "textarea",
                "required": false,
                "placeholder": "Enter DFE details"
            }
        ]
    },
    {
        "formRequest": "Actuarial Valuation Report (PDF)",
        "formDescription": "Required for Defined Benefit plans to complete Schedule SB/MB.",
        "fieldsToAskIfNotUploaded": [
            {
                "label": "Funding Target",
                "description": "Actuarially determined funding target.",
                "type": "number",
                "required": false,
                "min": 0,
                "prefix": "$"
            },
            {
                "label": "Actuarial Information",
                "description": "Additional DB plan actuarial details.",
                "type": "textarea",
                "required": false
            }
        ]
    },
    {
        "formRequest": "Enrolled Actuary Certification (PDF)",
        "formDescription": "Certification from the actuary responsible for DB plan calculations.",
        "fieldsToAskIfNotUploaded": [
            {
                "label": "Actuary Name",
                "description": "Name of the enrolled actuary.",
                "type": "text",
                "required": false
            },
            {
                "label": "Enrolled Actuary Number",
                "description": "Actuary's EA identification number.",
                "type": "text",
                "required": false
            }
        ]
    },
    {
        "formRequest": "Fidelity Bond Certificate (PDF)",
        "formDescription": "Proof of the ERISA-required bond for persons handling plan assets.",
        "fieldsToAskIfNotUploaded": [
            {
                "label": "Bond Coverage Amount",
                "description": "Dollar amount of the plan's fidelity bond.",
                "type": "number",
                "required": false,
                "min": 0,
                "prefix": "$"
            }
        ]
    }
];

export async function form5500({ sessionId, formId, userData, userId, serviceId, creditToDeduct }) {
    try {
        console.log("[Form 5500] Starting Form 5500 processing workflow...");
        console.log(`[Form 5500] Session ID: ${sessionId}, Form ID: ${formId}`);

        const formName = "Form 5500";

        // Fetch chat instance to get namespace
        console.log("[Form 5500] Fetching chat instance for namespace...");
        const chatInstance = await getFileOfChat(sessionId);
 
        // Check if user has uploaded files or only manual entries
        const hasUploadedFiles = chatInstance && chatInstance.namespace;
        const userFilesVectorStoreNamespace = hasUploadedFiles ? chatInstance.namespace : null;

        if (hasUploadedFiles) {
            console.log(`[Form 5500] Using namespace: ${userFilesVectorStoreNamespace}`);
        } else {
            console.log("[Form 5500] No namespace found - user has only manual entries (no uploaded files)");
        }

        // ═══════════════════════════════════════════════════════════════
        // STEP 1: CONTEXT GATHERING - Fetch session files (if applicable)
        // ═══════════════════════════════════════════════════════════════
        let sessionFiles = [];

        if (hasUploadedFiles) {
            console.log("[Form 5500] Step 1: Fetching session files...");
            try {
                const rawFiles = await getFileNameBySessionId(sessionId);
                sessionFiles = [...new Set(rawFiles)];
                console.log(`[Form 5500] Found ${sessionFiles.length} files:`, sessionFiles);
            } catch (error) {
                console.error("[Form 5500] Error fetching session files:", error);
                throw new Error("Failed to fetch session files");
            }

            if (sessionFiles.length === 0) {
                console.warn("[Form 5500] No files found for session despite having namespace");
                throw new Error("No files uploaded for this session");
            }
        } else {
            console.log("[Form 5500] Step 1: Skipping file fetch - user provided manual entries only");
        }

        // ═══════════════════════════════════════════════════════════════
        // STEP 2: DATA EXTRACTION - Create agentic RAG for each form request
        // ═══════════════════════════════════════════════════════════════
        console.log("[Form 5500] Step 2: Starting data extraction from files...");

        // Validate userData parameter
        if (!userData || !Array.isArray(userData)) {
            throw new Error("userData must be provided as an array");
        }

        console.log(`[Form 5500] Processing ${userData.length} form data items`);

        // Create structured data array
        const structuredData = [];

        // Create internal file reader tool
        const llm = openaiLLm(GPT5);

        const internalFileReaderTool = tool(
            async function (props) {
                try {
                    console.log(`[File Reader Tool] Query: "${props.ragQuery}"`);
                    const pineConeData = await queryPinecone(
                        props.ragQuery || "",
                        40,
                        {
                            indexName: fileDataVector,
                            namespace: userFilesVectorStoreNamespace || "",
                            embeddingModel: textAda002,
                        },
                        {
                            rerank: false,
                        }
                    );

                    if (!pineConeData || pineConeData.length === 0) {
                        console.log(`[File Reader Tool] No data found for query: "${props.ragQuery}"`);
                        return `No data found in the user's files for the given query. Return "None" for this field.`;
                    }

                    // Deduplicate based on pageContent
                    const uniqueContents = new Set();
                    const deduplicatedData = [];
                    for (const item of pineConeData) {
                        if (!uniqueContents.has(item.pageContent)) {
                            uniqueContents.add(item.pageContent);
                            deduplicatedData.push(item);
                        }
                    }
                    uniqueContents.clear();

                    const fileDataMerged = deduplicatedData
                        .map((item) => {
                            const metadataFileName = item.metadata.fileName || "";
                            if (metadataFileName) {
                                return `<FILE: ${metadataFileName}>${item.pageContent}</FILE>`;
                            }
                            return item.pageContent;
                        })
                        .join("\n");

                    console.log(`[File Reader Tool] Found ${deduplicatedData.length} relevant chunks`);
                    return `Here are Vector embeddings from user's files: ${fileDataMerged}`;
                } catch (error) {
                    console.error("[File Reader Tool] Error:", error);
                    return "Error occurred while reading internal file: " + error.message;
                }
            },
            {
                name: "read-user-file",
                description: "Read the user's uploaded file and extract necessary information. Use this tool aggressively with targeted queries.",
                schema: z.object({
                    ragQuery: z.string().describe("The RAG-optimized query to extract information from the user's file. Keep it 1-4 words maximum.")
                })
            }
        );

        // Process each form request
        for (const userDataItem of userData) {
            console.log(`\n[Form 5500] Processing: ${userDataItem.formRequest}`);

            // Find matching template
            const template = userFormData.find(t => t.formRequest === userDataItem.formRequest);

            if (!template) {
                console.warn(`[Form 5500] No template found for ${userDataItem.formRequest}`);
                continue;
            }

            const fieldsToExtract = template.fieldsToAskIfNotUploaded;

            // If file is uploaded, extract data using agent
            if (userDataItem.isFileUploaded && userDataItem.fileVectorized) {
                // Check if we actually have uploaded files available
                if (!hasUploadedFiles) {
                    console.warn(`[Form 5500] User marked file as uploaded but no namespace exists - skipping RAG extraction`);
                    structuredData.push({
                        formRequest: userDataItem.formRequest,
                        formDescription: userDataItem.description,
                        fieldsData: null
                    });
                    continue;
                }

                console.log(`[Form 5500] File uploaded: ${userDataItem.uploadedFile.name} - Extracting data...`);

                // Create file extraction agent
                const fileAgent = createReactAgent({
                    llm: llm,
                    tools: [internalFileReaderTool, new Calculator()],
                });

                try {
                    // Build questions for extraction
                    const questions = fieldsToExtract.map(field =>
                        `${field.label}: ${field.description}`
                    );

                    console.log(`[Form 5500] Extracting ${questions.length} fields from file...`);

                    const response = await fileAgent.invoke({
                        messages: [
                            new SystemMessage(`
You are a Form 5500 data extraction specialist. Your task is to extract EXACT data from the user's uploaded files.

CRITICAL RULES:
1. Use the "read-user-file" tool aggressively with targeted, short queries (1-4 words)
2. Extract real, verifiable data from the files
3. If data is NOT found in the files, return exactly "None" for that field
4. NEVER guess, assume, or invent data
5. For numbers, extract exact values without dollar signs or commas
6. For dates, use YYYY-MM-DD format
7. Return data in the format: "Label: Value"

Current document: ${userDataItem.formRequest}
Description: ${userDataItem.description}
`),
                            new HumanMessage(`Extract the following information from the uploaded file "${userDataItem.uploadedFile.name}":\n\n${questions.map((q, i) => `${i + 1}. ${q}`).join('\n')}\n\nReturn each answer in format "Label: Value". If not found, use "Label: None".`)
                        ]
                    }, {
                        recursionLimit: 100
                    });

                    // Extract AI response
                    const aiMessage = response.messages
                        .filter((msg) => msg.getType() === "ai")
                        .map((msg) => msg.content)
                        .filter((c) => c !== undefined && c !== "")
                        .join("\n");

                    console.log(`[Form 5500] Extraction result:\n${aiMessage}`);

                    // Parse extracted data
                    const extractedFormData = {};
                    const lines = aiMessage.split('\n');

                    for (const field of fieldsToExtract) {
                        const matchLine = lines.find(line =>
                            line.toLowerCase().includes(field.label.toLowerCase())
                        );

                        if (matchLine) {
                            const parts = matchLine.split(':');
                            if (parts.length >= 2) {
                                const value = parts.slice(1).join(':').trim();
                                extractedFormData[field.label] = value === "None" ? null : value;
                            }
                        } else {
                            extractedFormData[field.label] = null;
                        }
                    }

                    structuredData.push({
                        formRequest: userDataItem.formRequest,
                        formDescription: userDataItem.description,
                        fieldsData: extractedFormData
                    });

                    console.log(`[Form 5500] Extracted data:`, extractedFormData);

                } catch (error) {
                    console.error(`[Form 5500] Error extracting from file:`, error);
                    structuredData.push({
                        formRequest: userDataItem.formRequest,
                        formDescription: userDataItem.description,
                        fieldsData: null
                    });
                }

            } else if (userDataItem.formData) {
                // User manually entered data
                console.log(`[Form 5500] Using manually entered data`);
                structuredData.push({
                    formRequest: userDataItem.formRequest,
                    formDescription: userDataItem.description,
                    fieldsData: userDataItem.formData
                });
            } else {
                // No data available - skip this item to avoid sending empty/null data to LLM
                console.log(`[Form 5500] No data available for ${userDataItem.formRequest} - skipping`);
                // Don't push null data - it wastes tokens and provides no value
            }
        }

        console.log(`[Form 5500] Structured Data (${structuredData.length} items with actual data):`, JSON.stringify(structuredData, null, 2));

        console.log(`\n[Form 5500] Step 2 Complete. Structured data prepared for ${structuredData.length} sections.`);

        // ═══════════════════════════════════════════════════════════════
        // STEP 3: FORM FILLING - Download form, get fields, and fill
        // ═══════════════════════════════════════════════════════════════
        console.log("\n[Form 5500] Step 3: Starting Form 5500 filling process...");

        const copyPath = `processingIRSFile/${sessionId}`;

        // Create directory if doesn't exist
        if (!fs.existsSync(copyPath)) {
            fs.mkdirSync(copyPath, { recursive: true });
            console.log(`[Form 5500] Created directory: ${copyPath}`);
        }

        // Download Form 5500
        console.log(`[Form 5500] Downloading Form 5500 PDF...`);
        try {
            await downloadIRSForm(formName, copyPath);
            console.log(`[Form 5500] Form downloaded successfully`);
        } catch (error) {
            console.error(`[Form 5500] Error downloading form:`, error);
            throw error;
        }

        // Get form fields
        console.log(`[Form 5500] Retrieving form field metadata...`);
        let formFields = [];
        try {
            formFields = await getFormField(formName);
            console.log(`[Form 5500] Found ${formFields.length} fields in the form`);
        } catch (error) {
            console.error(`[Form 5500] Error getting form fields:`, error);
            throw error;
        }

        // Create form filler agent
        console.log(`[Form 5500] Creating form filler agent...`);

        const formFillerAgent = createReactAgent({
            llm: openaiLLm(GPT5),
            tools: [new Calculator()],
        });

        console.log(`[Form 5500] Invoking form filler agent with structured data...`);

        try {
            const response = await formFillerAgent.invoke({
                messages: [
                    new SystemMessage(`
You are an expert CPA specializing in ERISA compliance and Form 5500 preparation for the Department of Labor. You have 20+ years of experience completing Form 5500 filings with 100% accuracy.

YOUR MISSION:
Complete Form 5500 with the highest professional standards, ensuring every field is filled accurately based on the provided structured data. This is a live DOL filing - accuracy is paramount.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
OUTPUT FORMAT - STRICT JSON (NO DEVIATIONS)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Return ONLY this exact JSON structure:
{
  "fill": [
    { "fieldIndex": 1, "value": "ABC Corporation" },
    { "fieldIndex": 5, "value": "12-3456789" }
  ],
  "considerationForUser": [
    {
      "sectionName": "Part I - Annual Report Identification",
      "line": "1a",
      "note": "Verify plan sponsor EIN matches IRS records"
    }
  ]
}
- fill array can't be empty - atleast provide 1 field if data is totally not fillable. if fill array is empty then it is invalid. "fill" field is most important part so properly add all data ,but if no data is available still provide atleast 1 field with some value so it dont fall into empty/invalid json.

JSON FORMATTING RULES (CRITICAL):
✓ NO trailing commas before closing ] or }
✓ Use double quotes for all strings
✓ No comments, no markdown, no extra text
✓ Start response with { and end with }
✓ All brackets and braces properly matched

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
FIELD FILLING INSTRUCTIONS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

DATA TYPE FORMATTING:
1. CHECKBOXES: Use "1" for checked, "0" for unchecked
2. TEXT: Exact text from structured data, properly capitalized
3. NUMBERS: Numeric values only - NO dollar signs, NO commas (e.g., "150000" not "$150,000")
4. DATES: MM/DD/YYYY format (e.g., "12/31/2024")
5. EIN: XX-XXXXXXX format (e.g., "12-3456789")
6. PHONE: (XXX) XXX-XXXX format
7. ZIP: 5-digit or 9-digit format (e.g., "12345" or "12345-6789")

COMPLETENESS REQUIREMENTS:
- Analyze ALL sections of Form 5500 (Part I through Part XII)
- Fill EVERY field where data is available in structured data
- For calculated fields, perform calculations using provided data
- Cross-reference related fields for consistency
- Verify totals and subtotals match component values

QUALITY STANDARDS (CPA-LEVEL):
✓ Verify mathematical accuracy for all calculated fields
✓ Ensure data consistency across related sections
✓ Match field descriptions precisely to structured data
✓ Apply proper formatting for each field type
✓ Validate required vs. optional field completion
✓ Check for logical errors (e.g., ending balance = beginning balance + contributions - distributions + gains)

DATA EXTRACTION LOGIC:
1. DIRECT MATCH: If structured data has exact field name, use that value
2. DERIVED VALUES: Calculate from available data (e.g., net income = contributions + investment income - benefits paid - expenses)
3. CROSS-SECTION: Pull data from related sections when appropriate
4. VALIDATION: Skip fields where data is missing/null - never guess

SKIP THESE SCENARIOS:
✗ Data value is null, undefined, or "None"
✗ Field requires information not in structured data
✗ Checkbox state is ambiguous
✗ Calculated field missing necessary components

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CONSIDERATION FOR USER GUIDELINES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Flag these for user review:
1. MISSING CRITICAL DATA: Required fields with no data source
2. CALCULATED DISCREPANCIES: Totals that don't reconcile
3. UNUSUAL VALUES: Outliers requiring verification (e.g., 100% participant turnover)
4. CONDITIONAL LOGIC: Fields dependent on user decisions (e.g., plan type selection)
5. COMPLIANCE ITEMS: Signature requirements, late filing indicators, amendments
6. PROFESSIONAL JUDGMENT: Items requiring CPA/actuary certification

Format each consideration with:
- sectionName: Exact section title from Form 5500
- line: Specific line number (e.g., "1a", "4a(1)", "Schedule H, Line 4i")
- note: Clear, actionable guidance for the user

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
AVAILABLE FORM FIELDS (${formFields.length} total)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${formFields.map((f) => `Index ${f.index}: "${f.desc}" (Type: ${f.type})`).join('\n')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

REMEMBER: You are preparing an official DOL filing. Every field matters. Be thorough, accurate, and professional.
`),
                    new HumanMessage(`
STRUCTURED DATA FROM USER:
${JSON.stringify(structuredData, null, 2)}

TASK:
Analyze the above structured data and fill Form 5500 with CPA-level accuracy. This is a COMPLETE, END-TO-END form filling exercise.

REQUIREMENTS:
1. Process ALL ${formFields.length} available fields systematically
2. Fill EVERY field where you have sufficient data
3. Perform ALL necessary calculations (totals, subtotals, reconciliations)
4. Ensure mathematical and logical consistency across the entire form
5. Flag ALL items requiring user review in considerationForUser

APPROACH:
- Section-by-section analysis (Part I → Part XII, plus all applicable Schedules)
- Direct mapping for explicitly provided data
- Intelligent derivation for calculable fields
- Professional judgment for flagging review items

CRITICAL: Return ONLY the JSON object. Start with { and end with }. No markdown, no explanations.

BEGIN FORM FILLING NOW.
`),
                    new HumanMessage(`
QUALITY CONTROL CHECKLIST:

Before finalizing your JSON response, verify:
✓ All sponsor identification fields filled (name, EIN, address)
✓ All plan identification fields filled (plan name, number, type)
✓ All financial fields with available data filled
✓ All participant count fields filled
✓ All required checkboxes marked appropriately
✓ Mathematical accuracy: Assets = Liabilities + Net Assets
✓ Financial reconciliation: Ending = Beginning + Income - Distributions
✓ Date consistency: All dates within plan year
✓ No invented or assumed data

FINAL REMINDER: This is a live DOL filing. Fill comprehensively, accurately, and professionally. Aim for 100+ filled fields minimum if data supports it.

Return your complete JSON now.
`)
                ]
            }, {
                recursionLimit: 150
            });

            // Extract response
            let text = response.messages
                .filter((msg) => msg.getType() === "ai")
                .map((msg) => msg.content)
                .filter((c) => c !== undefined && c !== "")
                .join("\n");

            console.log("[Form 5500] Filler Agent Raw Response:", text);

            // Parse JSON response with robust error handling
            let parsed = { fill: [], considerationForUser: [] };
            try {
                parsed = JSON.parse(text);
            } catch (parseError) {
                console.log("[Form 5500] Initial parse failed, attempting cleanup...");

                // Try comprehensive cleaning
                let cleaned = text
                    // Remove markdown code blocks
                    .replace(/```json\s*/g, "")
                    .replace(/```\s*/g, "")
                    // Remove everything before first {
                    .replace(/^[^{]*/, "")
                    // Remove everything after last }
                    .replace(/[^}]*$/, "")
                    // Remove trailing commas before closing brackets/braces
                    .replace(/,(\s*[}\]])/g, "$1")
                    // Remove comments (single-line and multi-line)
                    .replace(/\/\*[\s\S]*?\*\//g, "")
                    .replace(/\/\/.*/g, "")
                    .trim();

                try {
                    parsed = JSON.parse(cleaned);
                    console.log("[Form 5500] Successfully parsed cleaned JSON");
                } catch (e) {
                    console.error("[Form 5500] Failed to parse JSON after cleanup:", e.message);
                    console.error("[Form 5500] Cleaned text:", cleaned.substring(0, 500));
                    const structuredRes = z.object({
                        fill: z.array(z.object({
                            fieldIndex: z.number(),
                            value: z.string()
                        })).describe("Fields to fill in the form"),
                        considerationForUser: z.array(z.object({
                            sectionName: z.string(),
                            line: z.string(),
                            note: z.string()
                        })).describe("Items flagged for user review")
                    })
                    const sturcLLM = openaiLLm(GPT4_1).withStructuredOutput(structuredRes);
                    const res = await sturcLLM.invoke([
                        new SystemMessage(`You are a JSON parsing specialist. The user attempted to parse the following text into JSON but failed:with error: ${parseError.message}. and other parsing issue that can be ahead`),
                        new HumanMessage(`here is the text to parse: ${text}. Please extract and return the JSON object with the exact structure required.`)
                    ])
                    parsed = res.structuredData;
                    console.log("[Form 5500] Successfully parsed JSON using structured LLM");

                }
            } console.log(`[Form 5500] Parsed ${parsed.fill?.length || 0} fields to fill`);

            // Fill the form
            if (parsed.fill && Array.isArray(parsed.fill) && parsed.fill.length > 0) {
                const formPath = `${copyPath}/${sanitizeFileName(formName)}.pdf`;
                console.log(`[Form 5500] Filling form at: ${formPath}`);

                let successCount = 0;
                let errorCount = 0;

                for (const item of parsed.fill) {
                    try {
                        const fieldInfo = formFields.find(f => f.index === item.fieldIndex);
                        if (!fieldInfo) {
                            console.warn(`[Form 5500] Field index ${item.fieldIndex} not found in form metadata`);
                            errorCount++;
                            continue;
                        }

                        console.log(`[Form 5500] Filling field ${item.fieldIndex} (${fieldInfo.desc}): "${item.value}"`);
                        await fillFormField(formPath, fieldInfo, item.value);
                        successCount++;
                    } catch (error) {
                        console.error(`[Form 5500] Error filling field ${item.fieldIndex}:`, error.message);
                        errorCount++;
                    }
                }

                console.log(`\n[Form 5500] Form filling complete!`);
                console.log(`[Form 5500] Successfully filled: ${successCount} fields`);
                console.log(`[Form 5500] Errors: ${errorCount} fields`);
                console.log(`[Form 5500] Output file: ${formPath}`);

                // Log considerations for user
                if (parsed.considerationForUser && Array.isArray(parsed.considerationForUser) && parsed.considerationForUser.length > 0) {
                    console.log(`\n[Form 5500] ========== CONSIDERATIONS FOR USER ==========`);
                    parsed.considerationForUser.forEach((item, index) => {
                        console.log(`\n${index + 1}. ${item.sectionName || 'Section'}`);
                        console.log(`   Line: ${item.line || 'N/A'}`);
                        console.log(`   Note: ${item.note || 'No note provided'}`);
                    });
                    console.log(`\n[Form 5500] =============================================\n`);
                }

                // Step 4: Upload PDF to storage
                console.log("[Form 5500] Step 4: Uploading Form 5500 PDF to storage...");
                let fileUrl = null;
                try {
                    fileUrl = await uploadGenerateDocument(
                        formPath,
                        `${sessionId}/form_5500.pdf`,
                        taxfillingdocument,
                        true
                    );
                    console.log(`[Form 5500] Uploaded to: ${fileUrl}`);
                } catch (uploadError) {
                    console.error("[Form 5500] Error uploading PDF:", uploadError);
                    await updateErrorStatus({
                        id: formId,
                        isError: true,
                        errorMessage: `Upload failed: ${uploadError.message}`
                    });
                    throw uploadError;
                }

                // Step 5: Update database with file URL and review data
                console.log("[Form 5500] Step 5: Updating database with results...");
                try {
                    await updateFileUrlAndReview({
                        id: formId,
                        fileUrl: fileUrl,
                        userReview: parsed.considerationForUser || [],
                    });
                    if (userId && serviceId && deductCredit) {
                        try {
                            await deductCredit(userId, serviceId, creditToDeduct);
                            console.log(`[Tax Projection] Credits deducted for user ${userId}`);
                        } catch (creditError) {
                            console.error('[Tax Projection] Credit deduction failed:', creditError);
                        }
                    }
                    console.log("[Form 5500] Database updated successfully");
                } catch (dbError) {
                    console.error("[Form 5500] Error updating database:", dbError);
                    throw dbError;
                }

                // Step 6: Clean up temporary files and folder
                console.log("[Form 5500] Step 6: Cleaning up temporary files...");
                try {
                    const tempDir = copyPath;
                    if (fs.existsSync(tempDir)) {
                        fs.rmSync(tempDir, { recursive: true, force: true });
                        console.log(`[Form 5500] Cleaned up temporary directory: ${tempDir}`);
                    }
                } catch (cleanupError) {
                    console.error("[Form 5500] Error cleaning up temporary files:", cleanupError.message);
                    // Don't throw - cleanup failure shouldn't fail the whole process
                }

                return {
                    success: true,
                    filledFields: successCount,
                    errors: errorCount,
                    fileUrl: fileUrl,
                    structuredData: structuredData,
                    considerationForUser: parsed.considerationForUser || []
                };

            } else {
                console.warn("[Form 5500] No fields to fill in parsed response");
                await updateErrorStatus({
                    id: formId,
                    isError: true,
                    errorMessage: "No fields to fill in parsed agent response."
                });
                return {
                    success: false,
                    message: "No fields extracted from agent response"
                };
            }

        } catch (error) {
            console.error("[Form 5500] Error in form filling agent:", error);
            throw error;
        }

    } catch (error) {
        console.error("[Form 5500] Fatal error:", error);

        // Update error status in database
        if (formId) {
            try {
                await updateErrorStatus({
                    id: formId,
                    isError: true,
                    errorMessage: error.message || "Unknown error occurred"
                });
            } catch (dbError) {
                console.error("[Form 5500] Failed to update error status in database:", dbError);
            }
        }

        throw error;
    }
}

// // Run the function for testing
// const testSessionId = "b3ef6182-e004-4bc4-8cbb-5fe922182e0a";
// const testFormId = "test-form-id-123"; // In production, this comes from database

// form5500({ sessionId: testSessionId, formId: testFormId }).then(result => {
//     console.log("\n[Form 5500] Final Result:", JSON.stringify(result, null, 2));
// }).catch(error => {
//     console.error("\n[Form 5500] Process failed:", error);
// });