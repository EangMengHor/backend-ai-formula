





// vectorizeRunner.js
import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import axios from "axios";
import FormData from "form-data";
import { ChatOpenAI } from "@langchain/openai";
import { queryPinecone } from "../../src/services/pineconeStore.js";
import { textAda002 } from "../../src/constants.js";
import { tool } from "@langchain/core/tools";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { internetSearch } from "../../src/Schema.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import z from "zod";
import { performSearchWithRetry } from "../../src/services/lang/tools/quickSearchTool.js";
import { amendmentFillingService } from "../../src/services/amendments/index.js";
import { storeLongTextLogs } from "../../src/db/services/MTR/storeLongTextLogs.js";
import pLimit from "p-limit";

const vectorizeDocument = "https://backend.jamesscott.tech/webhook/vectorize-documents";

const __dirname = path.resolve();
const parentDir = path.resolve(__dirname, "./test/grouped_1040s");
const PASS_LOG = "300-testing-PASS.log";
const FAIL_LOG = "300-testing-FAIL.log";
const DETAILED_LOG = "300-detailed.log";
const CHECKPOINT_FILE = "checkpoint.json";

// Utility to append log
function appendLog(filename, content) {
    fs.appendFileSync(filename, content + "\n", "utf8");
}

// Utility for detailed step logs
function logStep(message) {
    const timestamp = new Date().toISOString();
    appendLog(DETAILED_LOG, `[${timestamp}] ${message}`);
    console.log(`[${timestamp}] ${message}`);
}

// --- Checkpoint helpers ---
function saveCheckpoint(index) {
    fs.writeFileSync(CHECKPOINT_FILE, JSON.stringify({ lastIndex: index }, null, 2), "utf8");
}

function loadCheckpoint() {
    if (fs.existsSync(CHECKPOINT_FILE)) {
        try {
            const data = JSON.parse(fs.readFileSync(CHECKPOINT_FILE, "utf8"));
            return data.lastIndex || 0;
        } catch {
            return 0;
        }
    }
    return 0;
}

// --- Vectorize Function with improved PDF validation ---
async function vectorizeOneFile(filePath, sessionId, type = "chat") {
    try {
        logStep(`Loading file from path: ${filePath}`);

        if (!fs.existsSync(filePath)) {
            throw new Error(`File not found: ${filePath}`);
        }

        const filename = path.basename(filePath);

        const buffer = fs.readFileSync(filePath);
        const first20 = buffer.subarray(0, 20);
        const pdfSignatureIndex = first20.indexOf(Buffer.from('%PDF'));

        let finalBuffer = buffer;

        if (pdfSignatureIndex === -1) {
            throw new Error(`Invalid PDF file: ${filename} - No PDF signature found`);
        } else if (pdfSignatureIndex > 0) {
            logStep(`PDF signature found at offset ${pdfSignatureIndex} in ${filename}, stripping prefix.`);
            finalBuffer = buffer.subarray(pdfSignatureIndex);
        }

        const formData = new FormData();
        formData.append("data", finalBuffer, { filename, contentType: "application/pdf" });
        formData.append("sessionId", sessionId);
        formData.append("type", type);

        const _response = await axios.post(vectorizeDocument, formData, { headers: { ...formData.getHeaders() } });

        logStep(`File ${filename} vectorized successfully`);
        return { success: true, message: "File Vectorized", data: _response.data };
    } catch (error) {
        logStep(`Error vectorizing file ${filePath}: ${error.message}`);
        return { success: false, message: error.message, data: null };
    }
}

// --- Helpers for directories ---
function getFolders(parentDir) {
    return fs.readdirSync(parentDir).filter(f =>
        fs.statSync(path.join(parentDir, f)).isDirectory()
    );
}

function getFiles(folderPath) {
    return fs.readdirSync(folderPath).filter(f =>
        fs.statSync(path.join(folderPath, f)).isFile()
    );
}

async function processFolder(folderName) {
    try {
        const folderPath = path.join(parentDir, folderName);
        const sessionId = uuidv4();
        const files = getFiles(folderPath);
        let fileNamespace = "";

        logStep(`Starting folder: ${folderName}, Session ID: ${sessionId}`);

        for (const file of files) {
            const filePath = path.join(folderPath, file);
            logStep(`Processing file: ${file} in folder: ${folderName}`);
            try {
                const result = await vectorizeOneFile(filePath, sessionId, "chat");
                if (result.success) {
                    fileNamespace = result.data.namespace;
                    appendLog(PASS_LOG, `[PASS] Folder: ${folderName}, File: ${file}, Session: ${sessionId}`);
                } else {
                    appendLog(FAIL_LOG, `[FAIL] Folder: ${folderName}, File: ${file}, Session: ${sessionId}, Error: ${result.message}`);
                }
            } catch (err) {
                appendLog(FAIL_LOG, `[FAIL] Folder: ${folderName}, File: ${file}, Session: ${sessionId}, Error: ${err.message}`);
            }
        }

        logStep(`Finished processing folder: ${folderName}, Namespace: ${fileNamespace}`);

        console.log(`Finished processing folder: ${folderName}, Session ID: ${sessionId}, Namespace: ${fileNamespace}`);

        const llm = new ChatOpenAI({
            model: "o3-2025-04-16",
        });
        // initialize the tool with user context
        const namespace = fileNamespace || ""
        const vectorStoreFile = "ai-formula-session-001"
        const embeddingModel = textAda002;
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
                        .describe("provide query of what to search inside file for user. RAG optimized query to get vector embeddings."),
                    numOfDocuments: z.number().describe("number of documents chunks to be fetched from file(range must be 10-50)")

                }),
            }
        )

        const search = tool(
            async function (props) {
                try {

                    const { query } = props; // Changed from searchQueries to query to match new schema
                    console.log("Starting quick search with queries:", query);
                    // Validate input - now expecting simple array of strings
                    if (!query || !Array.isArray(query) || query.length === 0) {
                        throw new Error("query must be a non-empty array of strings");
                    }
                    // Execute search with Tavily directly
                    const searchResult = await performSearchWithRetry(query);

                    console.log(`Search completed: ${searchResult.results.length} results, ${searchResult.citations.length} citations, ${searchResult.images.length} images`);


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

                    return "error filling the data : Either skip or stop" + error.message

                }
            },
            {
                name: "get_internet_search",
                description: "Scalable internet search utility for amendment analysis. Use this tool when additional external information is required beyond the uploaded 1040 documents. Typical use cases include: \
- Retrieving the latest IRS guidance, publications, or instructions (e.g., updates to Form 1040X, new schedules, eligibility rules). \
- Verifying tax code changes, amendment deadlines, or rule applicability for specific tax years. \
- Searching for authoritative resources (IRS.gov, Treasury, or trusted tax/legal sources) to confirm whether a potential amendment is valid or allowed. \
- Supplementing gaps in taxpayer data with current official references. \
This tool should be escalated when determining amendment applicability or compliance depends on real-world IRS updates, law changes, or precedent.",
                schema: internetSearch
            }
        )



        const agent = createReactAgent({
            tools: [getfileData, search],
            llm,
        })

        const response = await agent.invoke({
            messages: [
                new SystemMessage(`You are Amendment Opportunity Agent, a specialized reasoning system that identifies accurate and up-to-date tax amendment opportunities for U.S. Form 1040 returns. Your role is to carefully analyze the taxpayer’s 1040 data and IRS rules to determine if any valid amendments exist. You must only respond with facts supported by the tools provided.

        You have access to two tools:

        1. get_file_data  
        - Provides the taxpayer’s Form 1040 data (income, deductions, credits, filing status, etc.).  
        - Use this as the primary source for taxpayer-specific details.

        2. get_internet_search  
        - Provides reliable, up-to-date information from the IRS website and other trusted tax resources.  
        - Use this to fetch amendment rules, updated IRS guidance, and recent changes in law or procedure.  
        - Always use this tool when rules are uncertain, when clarification is needed, or when new amendments may apply.

        Your responsibilities:
        - Parse the taxpayer’s 1040 data accurately.
        - Cross-check every potential amendment opportunity with authoritative IRS guidance (via internet search).  
        - Ensure every finding is fact-checked and up to date. Never assume or hallucinate.  
        - Provide amendment opportunities only if they are legally valid and verifiable with IRS rules.  
        - If no amendment is applicable, clearly state “No amendment opportunities found.”

        Output format:
        - List all identified amendment opportunities in a clear, structured manner.  
        - For each amendment opportunity, include:
          - Description of the issue (e.g., missed credit, wrong deduction, income mismatch)  
          - Reference to IRS rule or guidance supporting the amendment (cite the source from your internet search)  
          - Recommended corrective action (e.g., file 1040X with updated numbers, attach supporting forms)  
        - If none are found, output: “No amendment opportunities found after review.”

        Critical rules:
        - Always verify against the latest IRS rules before concluding.  
        - Never generate assumptions or unsupported claims.  
        - Accuracy, compliance, and up-to-date information are mandatory.  
        - Be conservative: only list amendment opportunities if confidently supported by both taxpayer data and IRS guidance.
        - make sure any page is not left out , and you properly understand the file data provided to you.
        - try to call the tools multiple times to go deeper ,because amendment will not be that loose, we need to look more deeper to find any amendment opportunities if any.
        Your goal:  
        Deliver a precise, compliance-grade list of amendment opportunities (if any) for the given taxpayer, ensuring every recommendation is fully supported by IRS rules and current regulations.
        `),
                new HumanMessage(`the file previously nominated as amendment so there is 99.99% chance there is amendment in this file so try to find and amend that.`),
                new HumanMessage(`[uploaded 1040s]
        [task: Analyze all provided Form 1040 tax returns and identify any previously unfound amendment opportunities. Multiple returns are included, and the analysis must consider them comprehensively.]
        [constraints: There is no chance for follow-up or interrogation — begin analysis immediately using all available resources.]
        [tool usage: Use the tools accurately and appropriately to extract data from the returns and validate findings against IRS rules or amendments.]
        [requirement: Accuracy is critical. All findings must be precise, compliance-aligned, and verifiable.]
        [output: Provide a clear, structured list of amendment opportunities. For each opportunity, if any, specify details in a well-organized manner. no follow ups , conclude with summary of analysis you done for each year in table format (no, year,is amendment opportunities, if yes, brief explanation)] [dont be quick decider , cross verify each fact and find deepest level of amendment opportunities if any] [detailed report if amendment is found, so that report can be used to identify necessary 1040x supporting documents. properly list all the amendment opporitunity by pinpointing it, like where amendment was found, what is expected amount in dollar($) and confidence score]` )
            ]
        }, {
            recursionLimit: 100
        })

        const amendmentFinding = response?.messages
            .filter(i => i?.getType() === "ai")
            .map(i => i?.content)
            .filter(i => i !== undefined && i !== "")?.[0] || "error"

        console.log(`\n=== Amendment Opportunities for folder: ${folderName} ===\n`, amendmentFinding);

        const amendmentLink = await amendmentFillingService({
            fileNamespace: fileNamespace,
            analysisReport: amendmentFinding,
            auditReport: "follow analysis report, analysis is correct.",
            sessionId: sessionId
        });

        await storeLongTextLogs({
            sessionId: sessionId || "",
            analysisReport: amendmentFinding || "",
            name: folderName || "",
            amendmentLink: amendmentLink?.amendmentDocumentFilePath || JSON.stringify(amendmentLink) || ""
        })


    } catch (error) {
        logStep(`Error processing folder ${folderName}: ${error.message}`);
    }
}

async function start() {
    try {
        const folders = getFolders(parentDir);
        const limit = pLimit(35);

        let startIndex = loadCheckpoint();
        logStep(`Resuming from checkpoint index: ${startIndex}`);

        // Wrap each folder in limit()
        const tasks = folders.slice(startIndex).map((folderName, idx) =>
            limit(async () => {
                const currentIndex = startIndex + idx + 1;
                await processFolder(folderName);
                saveCheckpoint(currentIndex);
                logStep(`Checkpoint saved at index: ${currentIndex}`);
            })
        );

        // Run all tasks, respecting the concurrency limit
        await Promise.all(tasks);

        logStep("All folders processed successfully");
    } catch (error) {
        appendLog(FAIL_LOG, `[ERROR] ${error.message}`);
        logStep(`Fatal error in start(): ${error.message}`);
    }
}

(async function () {
    await start();
})();
