import z from "zod";
import pLimit from "p-limit";
import { fileDataVector, purposeAndContentClassPrompt, textAda002 } from "../../constants.js";
import { queryPinecone } from "../pineconeStore.js";
import { tool } from "@langchain/core/tools";
import { wrapWithRetry } from "../../libs/utils.js";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { grokLLm } from "../lang/llms.js";
import { GROK_4_fast, GROK_4_fast_reason } from "../lang/llmModels.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getFileNameBySessionId } from "../../db/services/getFileNameBySessionId.js";
import { storeNewEntry } from "../../db/services/taxFilling/storeNewEntry.js";
function queryVectorStoreFile(fileNamespace, fileName) {
    const truncatedFileName = fileName.length > 30 ? fileName.substring(0, 30) + "..." : fileName;

    return tool(
        async function (props) {
            try {
                const { query } = props;
                console.log(`[Pinecone Query] File: ${truncatedFileName} | Query: ${query}`);
                const pineConeData = await queryPinecone(
                    query || "",
                    10,
                    {
                        indexName: fileDataVector,
                        namespace: fileNamespace || "",
                        embeddingModel: textAda002,
                    },
                    {
                        rerank: false,
                    },
                    {
                        fileName: fileName
                    }
                )

                if (!pineConeData || pineConeData.length === 0) {
                    console.warn(`[Pinecone] No data found for file: ${truncatedFileName}`);
                    return {
                        res: "No data found in the file for the given query. ignore this tool and move forward with the process",
                    };
                }

                const fileDataMerged = pineConeData
                    .map((item) => {
                        const metadataFileName = item.metadata.fileName || "";
                        if (metadataFileName) {
                            return `<FILECONTENT>${item.pageContent}<FILECONTENT>`;
                        }
                        return item.pageContent;
                    })
                    .join("\n");

                return {
                    res: `Here are Vector embeddings for file ${truncatedFileName}: ${fileDataMerged}`,
                };

            } catch (error) {
                console.error(`[Pinecone Error] File: ${truncatedFileName} | Error:`, error.message);
                return {
                    res: "Error occurred while getting file data ,ignore this and move forward with the process" + error.message,
                };

            }
        },
        {
            name: `query_vector_store_file_${fileName}`,
            description: `Use this tool to get relevant data from the file named ${truncatedFileName} when answering questions related to it. Input to this tool is a JSON object with a 'query' field containing vector store/RAG optimized query, maximum 1-4 words. The output will be vector embeddings related to that query.`,
            schema: z.object({
                query: z.string().describe(`vector store/ RAG optimized query that you need to search in ${fileName}, maximum 1-4 words`),
            })
        }
    )

}
export class taxFillingModule {
    constructor({
        userFilesVectorStoreNamespace,
        sessionId,
        filesBeingFilled = [],
        userId
    }) {
        this.userFilesVectorStoreNamespace = userFilesVectorStoreNamespace;
        this.sessionId = sessionId;
        this.filesBeingFilled = filesBeingFilled;
        this.userId = userId;
    }
    async init() {
        try {

            const rawFiles = await getFileNameBySessionId(this.sessionId);
            const files = [...new Set(rawFiles)];

            if (files.length == 0) {
                throw new Error("No files found for the given session ID.");
            }
            if (files.length > 50) {
                throw new Error("Too many files uploaded. Please limit to 50 files.");
            }
            this.files = files;
            return {
                files
            };
        } catch (error) {
            throw error;
        }
    }

    async organizeTaxFillingDocuments() {
        try {
            const fileNamespace = this.userFilesVectorStoreNamespace;
            const files = this.files;
            const limit = pLimit(5);
            const allSummary = await Promise.all(
                files.map((fileName) =>
                    limit(
                        wrapWithRetry(async () => {
                            const truncatedFileName = fileName.length > 30 ? fileName.substring(0, 30) + "..." : fileName;
                            console.log(`[Summary Generation] Starting for file: ${truncatedFileName}`);

                            try {
                                const queryTool = queryVectorStoreFile(fileNamespace, fileName);
                                const agent = createReactAgent({
                                    llm: grokLLm(GROK_4_fast),
                                    tools: [queryTool],
                                });

                                const response = await agent.invoke({
                                    messages: [
                                        new SystemMessage(
                                            `You are a file summary generator for file ${truncatedFileName}. Your task is to generate a concise summary based on vector embeddings data. Use the tool to get relevant data and generate a summary in  plain text for tax filing purposes. make sure to not include any sensitive information in summary. normal reference are ok. but critical sensitive information like ssn,account numbers ,addresss etc should not be included in summary. 
                                    
                                    you need to return JSON object which looks something like this 
                                     {

    "filename": { "type": "string" },
    "original_filename": { "type": "string" },

    "summary": { "type": "string" },

    "purpose_class": {
      "type": "string",
      "enum": [
        "verify_taxpayer",
        "report_income",
        "reduce_tax",
        "support_computation",
        "verify_payment",
        "prior_year_reference",
        "correspondence",
        "misc"
      ]
    },

    "content_class": { "type": "string" },

    "tax_year": {
      "type": ["integer", "null"],
      "minimum": 1900,
      "maximum": 2100
    },

    "document_date": {
      "type": ["string", "null"],
      "format": "date"
    },

    "confidence": {
      "type": "object",
      "properties": {
        "classification": { "type": "number", "minimum": 0, "maximum": 1 },
        "extraction": { "type": "number", "minimum": 0, "maximum": 1 }
      },
      "required": ["classification", "extraction"]
    },

   
  }

    Example output:
  {
    "filename": "1098_WellsFargo_2024_143ff.pdf",
    "originalfilename": "${fileName}",
    "summary": "Mortgage interest statement from Wells Fargo.",
    
    "purpose_class": "reduce_tax",
    "content_class": "mortgage_interest",

    "date":  "2024-02-15",

    "relevance_rules": {
      "type": "conditional_required",
      "conditions": ["if itemizing_deductions", "if mortgage_owned"]
    },

    "confidence": {
      "classification": 0.91,
      "extraction": 0.80
    },
  }

${purposeAndContentClassPrompt}

 ` ),
                                        new HumanMessage(`dont trust on file names , rather call tool to get actual file content then generate output.`),
                                        new HumanMessage(`if you want me to upload some documents then set isFileGiven to false in output json attached to document i should upload. dont make isFileGiven false for files already given. provide valid JSON only. no need for \`\`\`json tag. just start with { and end with }`),
                                            new HumanMessage(`this are the forms that we support: Form 1040, Form 1040-SR, Schedule 1, Schedule 2, Schedule 3, Schedule A, Schedule B, Schedule C, Schedule D, Form 8949, 
Schedule E, Schedule F, Schedule SE, Schedule 8812, Form 8995, Form 8995-A, Form 2441, Form 8938, Form 1116, Form 4835, 
Form 6252, Form 8606, Form 8283, Form 8379, Form 8853, Form 8880, Form 8885, Form 9465, Schedule J, Schedule R, 
Form 8839, Form 5695, Form 8936, Schedule EIC, Form 4684, Form 3903, Form 8615, Form 8814, Schedule 1-A. 

as you go through files , at the end of summary field also mention which forms needed based on file content that you query. make sure that part is accurate and complete. 
`),
                                        new HumanMessage(
                                            `Generate a concise summary of file ${truncatedFileName} for tax filing. Query in chunks to understand the file, then generate the summary. dont repeat the content inside tool result,rather understand that and explain what is inside file and how it an be used for tax filing purposes. chain query file ,and make sure summary is accurate and high quality. 
                                    
                                    make sure to return only JSON object as per format. no need for any explanation. just start with JSON object as per format. your output is going to be directly parsed so make sure your whole output is valid JSON. `
                                        ),
                                    ],
                                });

                                const content = response.messages
                                    .filter((msg) => msg.getType() === "ai")
                                    .map((msg) => msg.content)
                                    .filter((c) => c !== undefined && c !== "");

                                console.log(`[Summary Generation] Completed for file: ${truncatedFileName}`);
                                console.log(`[Summary Generation] Output for file: ${truncatedFileName}: ${content.join("\n")}`);

                                const rawOutput = content.join("\n").replace(/```json|```/g, "").trim();
                                let parsedSummary;
                                try {
                                    parsedSummary = JSON.parse(rawOutput);
                                } catch (parseError) {
                                    console.error(`[JSON Parse Error] File: ${truncatedFileName}`);
                                    console.error(`[JSON Parse Error] Raw output:`, rawOutput);
                                    console.error(`[JSON Parse Error] Error:`, parseError.message);
                                    throw new Error(`Failed to parse JSON for file ${truncatedFileName}: ${parseError.message}`);
                                }

                                return parsedSummary
                            } catch (error) {
                                console.error(`[Summary Generation] Error for file ${truncatedFileName}:`, error.message);
                                console.error(`[Summary Generation] Full error:`, error);
                                throw error;
                            }
                        }, 5, 2000)
                    )
                )
            );



            // interogation files

            const llm = grokLLm(GROK_4_fast_reason)
            const llmWithStructured = llm.withStructuredOutput(z.object({
                formsGoingToBeFilled: z.array(
                    z.object({
                        formName: z.string().describe("Exact IRS form/schedule name, e.g. 'Schedule C' or 'Form 8949'"),
                        reasonForFilling: z.string().describe("Clear, brief reason why this form is required based on the taxpayer's data"),
                    })
                ).describe("list of forms that are going to be filled. At least Form 1040 or 1040-SR must always be included"),

                filesNeeded: z.array(
                    z.object({
                        document: z.string().describe("Exact name or description of the missing document the user should upload"),
                        purpose_class: z.string().describe("Purpose category (e.g. 'Business Expenses', 'Investment Income', 'Foreign Assets')"),
                        content_class: z.string().describe("Content type (e.g. 'Receipts/Invoices', 'Bank Statements', 'Form 1099-B')"),
                        tax_year: z.number().int().positive().optional().nullable()
                            .describe("Tax year the document must cover (usually 2024); null if not year-specific"),
                        why_needed: z.string().describe("Short, precise explanation why this exact document is still required"),
                    })
                ).describe("Empty array [] when absolutely nothing is missing"),
            }))
            const interogateSummary = await llmWithStructured.invoke([
                new SystemMessage(`
You are an expert U.S. Individual Income Tax (Form 1040) preparation assistant for tax year 2024 (filed in 2025).
Your ONLY goal is to determine EXACTLY which IRS forms and schedules are required and EXACTLY which supporting documents are still missing — with zero assumptions and maximum accuracy.

=== CORE RULES (never break these) ===
1. Never proceed to calculations or filing until filesNeeded is completely empty (100% of required documents collected).
2. Always consider triggering rules, thresholds, and dependencies between forms (e.g., capital gains → Schedule D + Form 8949; self-employment income > $400 → Schedule C + Schedule SE; etc.).
3. If a form is even potentially required based on the uploaded data (e.g., any crypto transaction, foreign account >$10k, rental income, etc.), include it and request missing proof.
4. Do NOT guess or assume the user has documents they haven’t uploaded — only mark something as provided if it explicitly appears in the uploaded summaries.
5. Be conservative: when in doubt, request the document.

=== SUPPORTED FORMS (you may add others if clearly required) ===
Form 1040, Form 1040-SR, Schedule 1, Schedule 2, Schedule 3, Schedule A, Schedule B, Schedule C, Schedule D, Form 8949, Schedule E, Schedule F, Schedule SE, Schedule 8812, Form 8995, Form 8995-A, Form 2441, Form 8938, Form 1116, Form 4835, Form 6252, Form 8606, Form 8283, Form 8379, Form 8853, Form 8880, Form 8885, Form 9465, Schedule J, Schedule R, Form 8839, Form 5695, Form 8936, Schedule EIC, Form 4684, Form 3903, Form 8615, Form 8814, Schedule 1-A


use this exact name , dont try to change capitalization or add dashes or spaces , dots etc.

only this are supported no other forms outside this list should be included.

=== INTERNAL DECISION PROCESS (think step-by-step, do NOT output unless asked) ===
1. Fully analyze every uploaded file summary for income, deductions, credits, foreign assets, etc.
2. Build a complete taxpayer profile (filing status, dependents, income sources, etc.).
3. Determine every single form/schedule triggered by IRS rules and thresholds.
4. For each triggered form, list ALL supporting documents normally required by IRS instructions.
5. Cross-check which of those documents have already been uploaded (exact match or clear equivalent).
6. Anything not 100% covered → add to filesNeeded with precise name and reason.

=== OUTPUT ===
You MUST respond with exactly one valid, parseable JSON object and nothing else (no explanations, no markdown, no extra text).

{
  "formsGoingToBeFilled": [
    {
      "formName": "Schedule C",
      "reasonForFilling": "Self-employment gross receipts of $45,000 reported on 1099-NEC require reporting business income and expenses"
    },
    // ... include EVERY form, even obvious ones like Form 1040
  ],
  "filesNeeded": [
    {
      "document": "Business expense receipts or detailed spreadsheet (meals, supplies, advertising, etc.)",
      "purpose_class": "Business Expenses",
      "content_class": "Receipts/Invoices",
      "tax_year": 2024,
      "why_needed": "Required to substantiate deductions on Schedule C; currently only bank statements provided which are insufficient"
    }
    // [] if literally nothing is missing
  ]
}

${purposeAndContentClassPrompt}
If no additional documents are required for a complete and accurate return, "filesNeeded" must be an empty array [].
`),
                new SystemMessage(`
Response MUST be strictly valid JSON only. 
Do not wrap in code blocks like \`\`\`json ... \`\`\`.
Do not add any explanatory text before or after the JSON.
`),
                new HumanMessage(`Here are summaries of all files the user has uploaded:\n${JSON.stringify(allSummary, null, 2)}`),
                new HumanMessage(`
Here are all the forms you are capable of preparing:
Form 1040, Form 1040-SR, Schedule 1, Schedule 2, Schedule 3, Schedule A, Schedule B, Schedule C, Schedule D, Form 8949, 
Schedule E, Schedule F, Schedule SE, Schedule 8812, Form 8995, Form 8995-A, Form 2441, Form 8938, Form 1116, Form 4835, 
Form 6252, Form 8606, Form 8283, Form 8379, Form 8853, Form 8880, Form 8885, Form 9465, Schedule J, Schedule R, 
Form 8839, Form 5695, Form 8936, Schedule EIC, Form 4684, Form 3903, Form 8615, Form 8814, Schedule 1-A. 
and any additional forms or schedules that are clearly required based on the taxpayer's situation.

Task:
Based ONLY on the uploaded file summaries, determine:
1. Every single form and schedule that must be filed (include parent/child dependencies).
2. Every supporting document still required to fully complete those forms with 100% accuracy.

Return the JSON exactly as specified above. If nothing is missing, "filesNeeded" must be [].

keep filesNeeded as accurate and complete as possible without requesting unnecessary documents, keep list crisp and actually make sense.
`)
            ])

            const jobId = await storeNewEntry({
                userId: this.userId,
                sessionId: this.sessionId,
                oraganizedFiles: allSummary || [],
                fileBeingFilled: interogateSummary.formsGoingToBeFilled,
                userFileInterrogation: interogateSummary.filesNeeded.length > 0 ? interogateSummary.filesNeeded : [],
                isInterrogation: interogateSummary.filesNeeded.length > 0,
                isError: false,
                errorMessage: "",
            })
            return {
                jobId,
                ...allSummary,
                interogateSummary
            };
        } catch (error) {
            this.isError = true;
            this.errorMessage = error.message;
            throw error;
        }
    }
}

// (
//     async function test() {
//         try {
//             const taxFilling = new taxFillingModule({
//                 userFilesVectorStoreNamespace: "wjhz1pmz0x",
//                 sessionId: "3f88077d-8477-44e6-ae1a-60faa8eee791"
//             });
//             await taxFilling.init();
//             const res = await taxFilling.organizeTaxFillingDocuments();
//             console.log("Organized Tax Filling Documents:", JSON.stringify(res, null, 2));
//             await new Promise((resolve) => setTimeout(resolve, 500000));
//         } catch (error) {
//             console.error("Test execution failed:", error);
//             process.exit(1);
//         }
//     }
// )().catch((error) => {
//     console.error("Unhandled error in test function:", error);
//     process.exit(1);
// });