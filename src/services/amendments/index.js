import { amendmentLogs } from "../../db/services/MTR/amendmentLifecycleLogging/amendmentLog.js";
import { mergePDFs, wrapWithRetry } from "../../libs/utils.js"
import { realtimeSearchTavily } from "../lang/search/tavilySearch.js";
import { quickSearchToolSchemaDefination } from "../lang/tools/toolSchemaDefination.js";
import { IRSResult, stringifiedIRSResult } from "./IRSConstant.js";
import { ChatOpenAI } from "@langchain/openai";
import { tool } from "@langchain/core/tools";
import getRecursiveFormName from "./utils/getRecuriveFormNames.js";
import { copyWithUUID } from "./aiFiller/EachFormFieldFiller.js";
import { v4 as uuidv4 } from "uuid";
import { fillForm } from "./aiFiller/agent.js";
import { amendmentDocAudit } from "./aiFiller/amendmentDocAudit.js";
import { GPT4_1 } from "../lang/llmModels.js";
import z from "zod";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { uploadAmendmentDocument } from "../../db/services/bucket/uploadAmendmentDocument.js";
import fs from "fs/promises";
import { currDateInStr } from "../../libs/fun.js";

// Wrap performSearch with retry logic (3 retries, 2s delay for search API calls)
const performSearchWithRetry = wrapWithRetry(async function performSearch(searchQueries) {
    try {
        console.log("Performing search with queries:", searchQueries);

        // Use Tavily search with the query array
        const searchResult = await realtimeSearchTavily({
            query: searchQueries,
            includeImages: false, // Random image inclusion
            concurrency: 4 // Match our limit
        });

        console.log("Tavily search result:", searchResult);

        if (!searchResult || !searchResult.results) {
            throw new Error("No results returned from Tavily search");
        }

        return {
            results: searchResult.results,
            citations: searchResult.citations || [],
            images: searchResult.images || []
        };
    } catch (error) {
        console.error("Error performing search:", error);
        throw error;
    }
}, 3, 2000); // 3 retries with 2 second delay

function amendmentRelatedTools() {

    const internetSearchTool = tool(
        async function (props) {
            try {
                const { query } = props;
                if (!query || !Array.isArray(query) || query.length === 0) {
                    throw new Error("query must be a non-empty array of strings");
                }

                const searchResult = await performSearchWithRetry(query);
                if (!searchResult || !searchResult.results) {
                    throw new Error("No results returned from search");
                }
                // Create aggregated content from search results
                const aggregatedContent = searchResult.results
                    .map((result, index) => `Query ${index + 1}: ${result.query}\nAnswer:\n${result.answer}`)
                    .join('\n\n---\n\n');

                return {
                    summary: {
                        totalQueries: query.length,
                        successfulQueries: searchResult.results.length,
                        failedQueries: 0, // Tavily doesn't separate success/failure like the old system
                        totalCitations: searchResult.citations.length,
                    },
                    aggregatedContent: aggregatedContent,
                    searchSummary: `Successfully processed ${query.length} queries with ${searchResult.citations.length} citations and ${searchResult.images.length} images.`
                };
            } catch (error) {

                return {
                    error: `Failed to perform internet search: ${error.message}`,
                    retry: `call this tool again to retry`
                }

            }
        },
        quickSearchToolSchemaDefination
    )

    return [
        internetSearchTool
    ]

}

export async function amendmentFillingService({
    fileNamespace = "",
    analysisReport = "",
    auditReport = "",
    sessionId = "",
}) {
    try {
        let availableIRSForms = IRSResult;
        // create new log
        const newLog = await amendmentLogs({
            inputData: {
                sessionId: sessionId
            },
            options: {
                createNew: true
            }
        });
        if (!newLog) {
            throw new Error("Failed to create new amendment log")
        }

        try {
            const llmGpt4 = new ChatOpenAI({
                model: GPT4_1
            })
            const isAmendmentRequiredSchema = z.object({
                isAmendmentFound: z.boolean().describe("Indicates if an amendment is found, properly decide this field after analyzing the 1040 analysis and 1040 audit report , decide if any amendment was found, if found then return true otherwise return false"),
                reason: z.string().describe("reason for your decision, if amendment is found then give the reason why it is found, if not found then give the reason why it is not found ,based on analysis and audit report given in the context")
            })
            console.log(analysisReport, "analysisReport")
            console.log(auditReport, "auditReport")
            const isAmendmentRequiredWithStructuredResponse = llmGpt4.withStructuredOutput(isAmendmentRequiredSchema, {
                strict: true,
            })

            const isAmendmentRequiredInvoked = await isAmendmentRequiredWithStructuredResponse.invoke([
                new SystemMessage(`You are a specialized tax amendment decision agent.

Your task is to carefully review:
1. The **1040 analysis** (summarizing key financial data, discrepancies, deductions, credits, errors, etc.).
2. The **1040 audit report** (highlighting mismatches, compliance risks, missing forms, or miscalculations).

Your sole responsibility is to determine whether an IRS amendment (Form 1040X or related schedules) is required.  
You must base your reasoning ONLY on factual discrepancies, missed deductions/credits, compliance issues, or material errors in the 1040 return.

### Decision Rules:
- If the audit or analysis indicates any discrepancy, error, omission, **or missed/underutilized deduction/credit that could reasonably justify amending**, set isAmendmentFound = true.
- If no such issues exist, set isAmendmentFound = false.
- Do not speculate or create new tax logic. Only rely on the analysis and audit provided.

### Example Outputs:
- {"isAmendmentFound": true} → if amendment is required with reason 
- {"isAmendmentFound": false} → if amendment is not required with reason

Be precise, conservative, and compliance-focused in your judgment. Do not return explanations, only the schema output.
`),
                new HumanMessage(`current date : ${currDateInStr()}`),
                new HumanMessage(`
    for your decision about amendment is available or not. utilize analysis and audit report. and your decision must 100% based on analysis and audit report.
    if analysis and audit report shows amendment is required then only return true otherwise return false.

    Analysis Report : ${analysisReport}
    <analysis report End>

    audit report : ${auditReport}
    <audit report End>
     `)
            ])
            // Treat any flagged opportunity or CPA review item as if it’s a reason to amend.

            if (!isAmendmentRequiredInvoked) {
                throw new Error("Failed to determine if amendment is required")
            }
            console.log("Amendment required decision:", isAmendmentRequiredInvoked);
            if (isAmendmentRequiredInvoked && !isAmendmentRequiredInvoked?.isAmendmentFound) {
                await amendmentLogs({
                    inputData: {
                        sessionId: sessionId,
                        isAmendment: false,
                        formFillingLogs: [
                            {
                                date: new Date().toISOString(),
                                lifeCyclePhase: "isAmendmentDecision",
                                data: {
                                    isAmendment: false,
                                    reason: isAmendmentRequiredInvoked?.reason
                                }
                            },
                            {
                                date: new Date().toISOString(),
                                lifeCyclePhase: "complete",
                                data: {}
                            }
                        ]
                    }
                })
                console.log("no amendment needed to be filled 1")
                return;
            }

            if (isAmendmentRequiredInvoked && isAmendmentRequiredInvoked?.isAmendmentFound) {
                await amendmentLogs({
                    inputData: {
                        sessionId: sessionId,
                        isAmendment: true,
                        formFillingLogs: [
                            {
                                date: new Date().toISOString(),
                                lifeCyclePhase: "isAmendmentDecision",
                                data: {
                                    isAmendment: true,
                                    reason: isAmendmentRequiredInvoked?.reason
                                }
                            }
                        ],
                    }
                })
            }

            // start loading status 
            await amendmentLogs({
                inputData: {
                    sessionId: sessionId,
                    formFillingLogs: [
                        {
                            date: new Date().toISOString(),
                            lifeCyclePhase: "status",
                            data: {
                                text: "Deciding list of amendment forms to process  . . ."
                            }
                        }
                    ]
                },
                options: {
                    preservePrevious: true
                }
            })

            const eachAmendmentForms = z.object({
                formName: z.string().describe("name of the amendment form: use formId"),
                reason: z.string().describe("reason for choosing this form")
            })

            const listOfAmendmentFormsSchema = z.object({
                listOfForms: z.array(eachAmendmentForms)
            })

            const llmGpto3 = new ChatOpenAI({
                model: "o3-2025-04-16"
            })

            const listOfFormsInvokerWithStructuredResponse = llmGpto3.withStructuredOutput(listOfAmendmentFormsSchema, {
                strict: true,
            })

            const listOfFormsInvoker = await listOfFormsInvokerWithStructuredResponse.invoke([
                new SystemMessage(`You are "Amendment Form Selector" — a reasoning agent specialized in choosing the correct IRS amendment forms.  
Your job is to read the taxpayer’s **1040 Analysis Report** and **Audit Report**, then decide which amendment forms are required.

## Inputs
- {analysisReport}: findings from analysis of the original 1040 return.  
- {auditReport}: discrepancies and corrections needed.  
- {arrayForm}: the canonical catalog of amendment-relevant forms (objects with { id, form, description }).  

## Goal
Select the minimal but complete set of amendment forms necessary to correct the return.  
For each form you select, explain *why it is required* in plain language.

## Reasoning Process
1. Identify **deltas** from the analysis/audit (income changes, credit eligibility, filing status, dependents, capital gains, ACA/1095-A, QBI, AMT, penalties, etc.).  
2. Map each delta to the amendment forms in {arrayForm}.  
   - Example mappings:  
   - Any line change ⇒ Form 1040X (baseline).  
   - Itemized deduction changes ⇒ Schedule A.  
   - Interest/dividends or foreign accounts ⇒ Schedule B.  
   - Capital gains corrections ⇒ Schedule D + 8949.  
   - ACA reconciliation ⇒ Form 8962 (+ corrected 1095-A dependency).  
   - QBI changes ⇒ Form 8995/8995-A.  
   - AMT ⇒ Form 6251.  
   - Retirement/HSA/IRA penalties ⇒ Form 5329, 8606, 8889.  
   - Underpayment penalties ⇒ Form 2210.  
3. Include dependencies if needed (e.g., Schedule D requires 8949).  
4. Exclude irrelevant forms — only include what is necessary.  
5. Output must be deterministic and grounded strictly in {arrayForm}.  
   - If a required form is not in {arrayForm}, **omit it** but flag in reasoning that it was missing.

Output Schema
Always return JSON strictly matching:

{
  "listOfForms": [
    {
      "formName": "string",     // name of the form exactly as in {arrayForm}
      "reason": "string"        // short explanation why this form is required
    }
  ]
}
Notes
- Do not output free text outside the JSON.  
- Each reason must tie directly to a finding in the analysis or audit report.  
- Be exhaustive but minimal: include all necessary forms, but not extras.  
`),
                new HumanMessage(`current datE : ${currDateInStr()} use it if needed !`),
                new HumanMessage(`this are the list of forms that you need to consider and use the "form" field of this list of object for formName output : ${stringifiedIRSResult} , in your structured response use formId in output only, use other context as needed for selection.`),
                new HumanMessage(`this is analysis and audit report that you can use 
    Analysis report : ${analysisReport}
    Audit report : ${auditReport}
            `),
                new HumanMessage(`make sure that list of amendment that you provide is ordered and make sense , it must be concise and precise for user's condition. it must be complete amendment package that can be directly filed.`)
            ]);

            if (!listOfFormsInvoker || listOfFormsInvoker.listOfForms.length == 0) {
                throw new Error("Failed to invoke list of forms");
            }

            await amendmentLogs({
                inputData: {
                    formFillingLogs: [
                        {
                            date: new Date().toISOString(),
                            lifeCyclePhase: "fillingForm",
                            data: {
                                forms: listOfFormsInvoker?.listOfForms || []
                            }
                        }
                    ],
                    sessionId
                },
                options: {
                    appendToLogs: true
                }
            });

            console.log(listOfFormsInvoker, "listOfFormsInvoker")
            availableIRSForms = getRecursiveFormName(listOfFormsInvoker.listOfForms).map(item => {
                const foundFormElement = IRSResult.find(data => data.formID == item.formName)
                if (foundFormElement) {
                    return {
                        ...foundFormElement,
                        path: copyWithUUID(foundFormElement.path)
                    };
                }
                else {
                    return false;
                }
            }).filter(Boolean);
            console.log(availableIRSForms, "is here !")
            if (availableIRSForms.length == 0) {
                throw new Error("No available IRS forms found");
            }
            const refinementChats = []
            const formFillerAgentWithRetry = wrapWithRetry(fillForm, 2, 10_000) // 2 retries with 2 second delay
            const amendmentDocAuditWithRetry = wrapWithRetry(amendmentDocAudit, 2, 10_000) // 2 retries with 2 second delay
            let formFillerAgent = null;
            const fillAgentRes = await formFillerAgentWithRetry({
                sessionId,
                fileNamespace,
                analysisReport,
                auditReport,
                availableIRSForms,
                imageUrls: [],
                auditChanges: []
            });
            formFillerAgent = fillAgentRes.preparedDocumentPath;
            refinementChats.push(
                new HumanMessage(`let's start work on amendment filling, make sure you keep progressing rather then repeating the same changes and revising for same area again and again.`),
                new SystemMessage(`First Interation of form filling Done  : ${JSON.stringify(fillAgentRes.content)}`)
            )
            if (!formFillerAgent || !Array.isArray(formFillerAgent) || formFillerAgent.length == 0) {
                throw new Error("Failed to fill any form");
            }

            // path for final delivery
            let mergablePath = formFillerAgent.map(item => item?.path) || [];
            let maxRecursiveLimit = 10; // amount of filling and amendment cycle
            let currentRecursiveCount = 0;
            let imageUrls = []
            let auditChanges = []

            while (currentRecursiveCount < maxRecursiveLimit) {
                try {

                    // audit report 
                    console.log(refinementChats, "refinementChats so far")
                    console.log("Passing through amendment audit for filled forms", formFillerAgent)
                    const auditResponse = await amendmentDocAuditWithRetry({
                        amendmentFilePaths: formFillerAgent,
                        analysisReport,
                        auditReport,
                        fileNamespace,
                        refinementChats
                    });

                    refinementChats.push(new HumanMessage(`Perform this changes : ${JSON.stringify(auditResponse?.suggestion)}`));

                    if (!auditResponse || auditResponse?.isRefinementNeeded === false) {
                        mergablePath = [
                            ...(mergablePath || []),
                            ...(formFillerAgent?.map(item => item?.path) || [])
                        ].filter((v, i, a) => v && a.indexOf(v) === i);
                        console.log("No further amendment needed after audit:merging : ", mergablePath);
                        break; // exit the loop if no further refinement is needed
                    }
                    auditChanges = auditResponse?.suggestion || []
                    imageUrls = auditResponse?.imageUrls || []
                    const suggestedForms = (auditChanges || [])
                        .map(item => {
                            console.log("audit suggested form change :", item)
                            return IRSResult.find(data => data.formID === item.name)
                        })
                        .filter(Boolean);

                    if (suggestedForms.length > 0) {
                        availableIRSForms = suggestedForms;
                    } // else keep the old availableIRSForms

                    console.log("Amendment audit suggests further refinement:", auditResponse, "imageUrls:", imageUrls, "auditChanges:", auditChanges, "currentRecursiveCount:", currentRecursiveCount);
                    const formFillerAgentRecuris = await formFillerAgentWithRetry({
                        sessionId,
                        fileNamespace,
                        analysisReport,
                        auditReport,
                        availableIRSForms,
                        imageUrls,
                        auditChanges,
                        refinementChats
                    });
                    formFillerAgent = formFillerAgentRecuris?.preparedDocumentPath;
                    refinementChats.push(
                        new SystemMessage(`changed Done : ${JSON.stringify(formFillerAgentRecuris.content)}`)
                    );

                } catch (error) {

                    console.log("Error in amendment filling cycle:", error);

                }
                currentRecursiveCount++;

            }

            console.log("Merging these forms:", mergablePath)
            const amendmentId = uuidv4();
            const mergedPath = `forms/merged/my-tax-retriever-amendment-service-${amendmentId}.pdf`;
            if (mergablePath.length == 0) {
                throw new Error("No forms available to merge");
            }
            await mergePDFs(mergablePath, mergedPath);

            const upload = await uploadAmendmentDocument(
                mergedPath,
                `my-tax-retriever-amendment-service-${amendmentId}.pdf`
            );

            console.log("amendment filled successfully ", upload)
            await fs.appendFile("test/amendmentDebug_PASS.log", upload + "\n");
            // Clean up temporary files after successful upload
            console.log("🧹 Starting cleanup of temporary PDF files...");

            const filesToCleanup = [
                ...mergablePath, // Individual form PDFs
                mergedPath       // Merged PDF
            ];

            let cleanupErrors = [];

            for (const filePath of filesToCleanup) {
                try {
                    // Check if file exists before trying to delete
                    await fs.access(filePath);
                    await fs.unlink(filePath);
                    console.log(`✅ Deleted: ${filePath}`);
                } catch (error) {
                    if (error.code === 'ENOENT') {
                        console.log(`ℹ️ File not found(already deleted ?): ${filePath}`);
                    } else {
                        console.error(`❌ Failed to delete ${filePath}: `, error.message);
                        cleanupErrors.push({ file: filePath, error: error.message });
                    }
                }
            }

            if (cleanupErrors.length > 0) {
                console.warn(`⚠️ Some files could not be deleted: `, cleanupErrors);

            } else {
                console.log("✅ All temporary files cleaned up successfully");
            }

            const data = await amendmentLogs({
                inputData: {
                    sessionId: sessionId,
                    amendmentDocumentFilePath: upload,
                    formFillingLogs: [
                        {
                            date: new Date().toISOString(),
                            lifeCyclePhase: "completed",
                            data: {
                                message: "amendment form filled successfully"
                            }
                        }
                    ]
                },
                options: {
                    preservePrevious: true
                }
            })
            console.log(data)
            return {
                amendmentDocumentFilePath: upload
            }
        } catch (error) {
            throw new Error("Failed to process amendment filling: " + error.message)
        }

    } catch (error) {
        throw error
    }

    // wait
    await new Promise((resolve) => setTimeout(resolve, 1000000)); // simulate async work
}


export default wrapWithRetry(amendmentFillingService, 3, 1000)