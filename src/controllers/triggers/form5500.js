import { MTR_Status_Codes } from "../../services/mtrStatusCode.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { openaiLLm } from "../../services/lang/llms.js";
import { GPT5 } from "../../services/lang/llmModels.js";
import { tool } from "@langchain/core/tools";
import z from "zod";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { queryPinecone } from "../../services/pineconeStore.js";
import { fileDataVector, textAda002 } from "../../config/constants.js";
import { Calculator } from "@langchain/community/tools/calculator";
import { getFileNameBySessionId } from "../../db/services/getFileNameBySessionId.js";
import { getFileOfChat } from "../../db/services/getFilesOfChat.js";
import { downloadIRSForm } from "../../db/services/bucket/downloadIRSForm.js";
import { getFormField } from "../../db/services/taxFilling/getFormField.js";
import { fillFormField } from "../../services/amendments/aiFiller/EachFormFieldFiller.js";
import { sanitizeFileName } from "../../utils/utils.js";
import fs from "fs";

export async function form5500Service(req, res) {
    try {
        console.log("[Form 5500 Service] Request received");

        const userId = req.user?.id;
        const { sessionId } = req.query;

        if (!sessionId) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "Session ID is required.")
            );
        }

        if (!userId) {
            return res.status(MTR_Status_Codes.UNAUTHORIZED).json(
                new apiError(MTR_Status_Codes.UNAUTHORIZED, "User authentication required.")
            );
        }

        console.log(`[Form 5500 Service] Processing for user ${userId}, session ${sessionId}`);

        // User form data template
        const userFormData = [
            {
                "formRequest": "Plan Document (PDF)",
                "formDescription": "Defines the core structure of the plan such as plan type, funding method, eligibility, and benefits.",
                "fieldsToAskIfNotUploaded": [
                    { "label": "Plan Name", "description": "Official name of the benefit plan.", "type": "text", "required": true },
                    { "label": "Plan Type", "description": "Type of plan such as 401(k), DB, welfare, etc.", "type": "select", "required": true },
                    { "label": "Funding Arrangement", "description": "How the plan is funded (Insurance, Trust, General Assets).", "type": "select", "required": true },
                    { "label": "Benefit Arrangement", "description": "Method of providing benefits.", "type": "select", "required": true }
                ]
            },
            {
                "formRequest": "Adoption Agreement (PDF)",
                "formDescription": "Contains the official setup of the plan including sponsor data, plan number, eligibility, vesting, and contribution definitions.",
                "fieldsToAskIfNotUploaded": [
                    { "label": "Plan Number", "description": "3-digit plan number assigned by the sponsor.", "type": "number", "required": true },
                    { "label": "Sponsor Name", "description": "Legal name of the employer sponsoring the plan.", "type": "text", "required": true },
                    { "label": "Sponsor EIN", "description": "Employer Identification Number.", "type": "text", "required": true },
                    { "label": "Eligibility Rules", "description": "Conditions for employee participation.", "type": "textarea", "required": true },
                    { "label": "Contribution Types", "description": "Types of contributions allowed.", "type": "textarea", "required": true }
                ]
            },
            // Add more templates as needed...
        ];

        // Fetch chat instance to get namespace
        console.log("[Form 5500 Service] Fetching chat instance for namespace...");
        const chatInstance = await getFileOfChat(sessionId);
        if (!chatInstance || !chatInstance.namespace) {
            return res.status(MTR_Status_Codes.INTERNAL_SERVER_ERROR).json(
                new apiError(MTR_Status_Codes.INTERNAL_SERVER_ERROR, "Chat instance or namespace not found for session.")
            );
        }
        const userFilesVectorStoreNamespace = chatInstance.namespace;
        console.log(`[Form 5500 Service] Using namespace: ${userFilesVectorStoreNamespace}`);

        const formName = "Form 5500";

        // Step 1: Fetch session files
        console.log("[Form 5500 Service] Step 1: Fetching session files...");
        let sessionFiles = [];
        try {
            const rawFiles = await getFileNameBySessionId(sessionId);
            sessionFiles = [...new Set(rawFiles)];
            console.log(`[Form 5500 Service] Found ${sessionFiles.length} files`);
        } catch (error) {
            console.error("[Form 5500 Service] Error fetching session files:", error);
            return res.status(MTR_Status_Codes.INTERNAL_SERVER_ERROR).json(
                new apiError(MTR_Status_Codes.INTERNAL_SERVER_ERROR, "Failed to fetch session files.")
            );
        }

        if (sessionFiles.length === 0) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "No files found for this session.")
            );
        }

        // Step 2: Extract data from files using agent
        console.log("[Form 5500 Service] Step 2: Extracting data from files...");

        const llm = openaiLLm(GPT5);
        const structuredData = [];

        // Create file reader tool
        const internalFileReaderTool = tool(
            async function (props) {
                try {
                    const pineConeData = await queryPinecone(
                        props.ragQuery || "",
                        40,
                        {
                            indexName: fileDataVector,
                            namespace: userFilesVectorStoreNamespace || "",
                            embeddingModel: textAda002,
                        },
                        { rerank: false }
                    );

                    if (!pineConeData || pineConeData.length === 0) {
                        return `No data found in the user's files for the given query. Return "None" for this field.`;
                    }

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

                    return `Here are Vector embeddings from user's files: ${fileDataMerged}`;
                } catch (error) {
                    console.error("[File Reader Tool] Error:", error);
                    return "Error occurred while reading internal file: " + error.message;
                }
            },
            {
                name: "read-user-file",
                description: "Read the user's uploaded file and extract necessary information.",
                schema: z.object({
                    ragQuery: z.string().describe("The RAG-optimized query to extract information from the user's file.")
                })
            }
        );

        // Process files and extract data
        for (const template of userFormData) {
            const fileAgent = createReactAgent({
                llm: llm,
                tools: [internalFileReaderTool, new Calculator()],
            });

            const questions = template.fieldsToAskIfNotUploaded.map(field =>
                `${field.label}: ${field.description}`
            );

            try {
                const response = await fileAgent.invoke({
                    messages: [
                        new SystemMessage(`You are a Form 5500 data extraction specialist. Extract EXACT data from files. If not found, return "None".`),
                        new HumanMessage(`Extract:\n${questions.map((q, i) => `${i + 1}. ${q}`).join('\n')}`)
                    ]
                }, { recursionLimit: 100 });

                const aiMessage = response.messages
                    .filter((msg) => msg.getType() === "ai")
                    .map((msg) => msg.content)
                    .join("\n");

                console.log(`[Form 5500 Service] Extracted: ${aiMessage.substring(0, 200)}...`);

                const extractedFormData = {};
                const lines = aiMessage.split('\n');
                for (const field of template.fieldsToAskIfNotUploaded) {
                    const matchLine = lines.find(line =>
                        line.toLowerCase().includes(field.label.toLowerCase())
                    );
                    if (matchLine) {
                        const parts = matchLine.split(':');
                        if (parts.length >= 2) {
                            const value = parts.slice(1).join(':').trim();
                            extractedFormData[field.label] = value === "None" ? null : value;
                        }
                    }
                }

                structuredData.push({
                    formRequest: template.formRequest,
                    formDescription: template.formDescription,
                    fieldsData: extractedFormData
                });
            } catch (error) {
                console.error(`[Form 5500 Service] Extraction error:`, error);
            }
        }

        console.log(`[Form 5500 Service] Structured data prepared for ${structuredData.length} sections`);

        // Step 3: Fill the form
        console.log("[Form 5500 Service] Step 3: Filling Form 5500...");

        const copyPath = `processingIRSFile/${sessionId}`;
        if (!fs.existsSync(copyPath)) {
            fs.mkdirSync(copyPath, { recursive: true });
        }

        await downloadIRSForm(formName, copyPath);
        const formFields = await getFormField(formName);

        const formFillerAgent = createReactAgent({
            llm: openaiLLm(GPT5),
            tools: [new Calculator()],
        });

        const response = await formFillerAgent.invoke({
            messages: [
                new SystemMessage(`
You are a Form 5500 completion specialist. Your task is to fill Form 5500 fields using the provided structured data.

CRITICAL RULES:
1. Return ONLY valid JSON (NO TRAILING COMMAS):
{
  "fill": [
    { "fieldIndex": 1, "value": "ABC Corporation" },
    { "fieldIndex": 5, "value": "12-3456789" }
  ],
  "considerationForUser": [
    {
      "sectionName": "section name",
      "line": "line number",
      "note": "important note"
    }
  ]
}

2. For CHECKBOXES: Use "1" for checked, "0" for unchecked
3. For TEXT fields: Use exact text from structured data
4. For NUMBERS: Use numbers only, no dollar signs or commas
5. For DATES: Use MM/DD/YYYY format
6. If data is missing or null, SKIP that field
7. NEVER invent or guess data

Fields:\n${formFields.map((f, i) => `Index ${f.index}: ${f.desc} (${f.type})`).join('\n')}
`),
                new HumanMessage(`Fill Form 5500 using:\n${JSON.stringify(structuredData, null, 2)}\n\nReturn filled data in exact JSON format. Start with { and end with }`)
            ]
        }, { recursionLimit: 150 });

        let text = response.messages
            .filter((msg) => msg.getType() === "ai")
            .map((msg) => msg.content)
            .join("\n");

        let parsed = { fill: [], considerationForUser: [] };
        try {
            parsed = JSON.parse(text);
        } catch (e) {
            console.log("[Form 5500 Service] Initial parse failed, attempting cleanup...");
            const cleaned = text
                .replace(/```json\s*/g, "")
                .replace(/```\s*/g, "")
                .replace(/^[^{]*/, "")
                .replace(/[^}]*$/, "")
                .replace(/,(\s*[}\]])/g, "$1")  // Remove trailing commas
                .replace(/\/\*[\s\S]*?\*\//g, "")  // Remove multi-line comments
                .replace(/\/\/.*/g, "")  // Remove single-line comments
                .trim();
            try {
                parsed = JSON.parse(cleaned);
                console.log("[Form 5500 Service] Successfully parsed cleaned JSON");
            } catch (err) {
                console.error("[Form 5500 Service] JSON parse error:", err.message);
                parsed = { fill: [], considerationForUser: [] };
            }
        }

        if (parsed.fill && Array.isArray(parsed.fill)) {
            const formPath = `${copyPath}/${sanitizeFileName(formName)}.pdf`;
            let successCount = 0;

            for (const item of parsed.fill) {
                try {
                    const fieldInfo = formFields.find(f => f.index === item.fieldIndex);
                    if (fieldInfo) {
                        await fillFormField(formPath, fieldInfo, item.value);
                        successCount++;
                    }
                } catch (error) {
                    console.error(`[Form 5500 Service] Error filling field ${item.fieldIndex}`);
                }
            }

            console.log(`[Form 5500 Service] Filled ${successCount} fields successfully`);

            return res.status(MTR_Status_Codes.SUCCESS).json(
                new apiResponse(MTR_Status_Codes.SUCCESS, {
                    filledFields: successCount,
                    outputPath: formPath,
                    structuredData: structuredData,
                    considerationForUser: parsed.considerationForUser || []
                }, "Form 5500 processed successfully.")
            );
        }

        return res.status(MTR_Status_Codes.INTERNAL_SERVER_ERROR).json(
            new apiError(MTR_Status_Codes.INTERNAL_SERVER_ERROR, "Failed to parse form filling response.")
        );

    } catch (error) {
        console.error("[Form 5500 Service] Error:", error);
        return res.status(MTR_Status_Codes.INTERNAL_SERVER_ERROR).json(
            new apiError(MTR_Status_Codes.INTERNAL_SERVER_ERROR, "An unexpected error occurred while processing Form 5500.")
        );
    }
}