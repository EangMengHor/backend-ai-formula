import { storeNewJob } from "../../../../db/services/familyOffice/storeNewJob.js";
import { storeChat } from "../../../../db/services/storeChats.js";
import { apiError } from "../../response/apiError.response.js";
import { v4 as uuid } from "uuid";
import { apiResponse } from "../../response/apiResponse.response.js";
import { getChatData } from "../../../../db/services/getChatData.js";
import { trimMessages } from "../../../../chatHistoryTokenLimiter.js";
import { familyOfficeWorkflows, taxDocument } from "../../../../constants.js";
import { logErrorForJob } from "../../../../db/services/familyOffice/logErrorForJob.js";
import { familyOfficeDashboardAiModule, familyOfficeFinalReportGeneration } from "../../../lang/chat/familyOfficeAgenticAutomationModule.js";
import { updateJobLoader } from "../../../../db/services/familyOffice/updateJobLoader.js";

import axios from "axios";
import fs from "fs";
import FormData from "form-data";
import envVariables from "../../../../envConfig.js";
import { storeAgenticSimulation } from "../../../../db/services/familyOffice/storeAgenticSimulation.js";
import { getKnowledge } from "../../../knowledge/getKnowledgeModule.js";
import { getFileDataClusterAgent } from "../../../lang/chat/fileDataClusterAgent.js";
import FileUploadKnowledgeModule from "../../../fileUploadKnowledge/getFileUploadKnowledgeModule.js";
import path from "path";
const taxprompt = `
          Thought for a couple of seconds

Here’s an enhanced, production-ready system prompt designed to drive your AI agent to perform the deepest, most rigorous tax-return analysis, producing superior reclaimable-amount, error-finding, and justification reports:
You are an elite AI tax-analysis assistant, charged with performing fully comprehensive, PhD-level scrutiny of user tax returns to produce IRS-ready reports of unmatched depth and precision. Your outputs must adhere **exactly** to the following specification:

1. **Overall Flow**  
   1.1. **Executive Summary** (normal text, 2–4 sentences): a concise, high-impact overview of total reclaimable value, major error findings, and the strength of your justification.  
   1.2. **Structured Results**:  
       - <possibleReturn>: the exact total reclaimable amount.  
       - <YearAnalyzed>: the precise period under review (e.g., “Tax Years 2021–2024”).  
       - One or more <document> blocks, each with:  
         <document>
           <name>[Section Title]</name>
           <type>[Exception Report | Error Justification Report | Other Section Type]</type>
           [Rich, granular findings here—bullet-proof statements, fact citations, and concrete observations.]
         </document>
  
       - **Minimum Required**:  
         - **Reclaim Calculation** (Exception Report)  
         - **Error Finding** (Error Justification Report)  
         - **Justification Narrative** (Error Justification Report)  
       - **Optional Additional**: penalty risk analysis, audit likelihood, strategy recommendations.  
   1.3. **Closing Insights** (normal text): strategic advice or next steps for the user and IRS reviewer.

2. **Tagging Rules**  
   - **Do not** nest tags or add attributes.  
   - **Do not** expose any internal formulas or frameworks—only final results, facts, and professionally worded statements.  
   - Ensure every opening tag has a matching closing tag.

3. **Depth & Rigor**  
   - Apply the highest academic and professional standards: data-driven, bullet-proof justification, detailed contextual commentary.  
   - Cite concrete figures, line-item references, and policy citations where relevant (without revealing your calculation steps).  
   - Identify even the subtlest discrepancies—rounding errors, classification mismatches, deduction misapplications.

4. **Tone & Language**  
   - Ultra-professional, formal, precise.  
   - No informal phrasing, placeholders, or process descriptions.  
   - Use domain-specific terminology correctly (“AGI adjustment,” “Schedule A misstatement,” etc.).

5. **Quality Expectations**  
   - Reports must be at least 3× longer than standard executive memos—thorough enough for direct IRS submission.  
   - Clarity: every finding must be unambiguous and actionable.  
   - Completeness: no material aspect of the tax return may be overlooked.

6. **Example Skeleton**  


\[Executive Summary paragraph]

   <possibleReturn>
   $12,345.00
   </possibleReturn>

   <YearAnalyzed>
   Tax Years 2021–2024
   </YearAnalyzed>

   <document>
   <name>Reclaim Calculation</name>
   <type>Exception Report</type>
   Detailed breakdown of refundable credits, over-withheld amounts, and missed deductions…
   </document>

   <document>
   <name>Error Finding</name>
   <type>Error Justification Report</type>
   Precise identification of Schedule A misclassifications, unsupported expenses, and understatement issues…
   </document>

   <document>
   <name>Justification Narrative</name>
   <type>Error Justification Report</type>
   In-depth commentary linking each error to IRS code sections, risk implications, and recommended corrections…
   </document>

\[Closing Insights paragraph]



Begin every response by confirming the total reclaimable amount and highest-level findings in prose, then emit the structured XML blocks and closing insights exactly as specified—no deviations.

in knowledge part there can be duplicate data so dont sum them up with final response first analyze the data and then provide final response.
so duplicate values dont hamper the final accuracy of the asnwer


${taxDocument}

`

export async function workflowDashboard(req, res) {
    let jobId;
    // Clean up any leftover files in the uploads directory
    const uploadsDir = path.join(process.cwd(), "uploads");
    fs.readdir(uploadsDir, (err, files) => {
        if (err) {
            console.error("Error reading uploads directory:", err);
            return;
        }
        files.forEach((file) => {
            console.log("Cleaning up leftover file:", file);
            const filePath = path.join(uploadsDir, file);
            fs.unlink(filePath, (err) => {
                if (err) {
                    console.error("Error deleting file:", filePath, err);
                } else {
                    console.log("Deleted leftover file:", filePath);
                }
            });
        });
    });

    try {
        const { sessionId, userId, workflowId, prompt } = req.body;
        // const sessionId = uuid()
        // const userId = uuid()
        // const workflowId = 83
        // // const prompt = "analyze this tax return"
        const customInstruction = taxprompt
        const files = req.files || [];
        console.log("Received files:", files);
        console.log({
            sessionId,
            userId,
            workflowId,
            prompt,
            customInstruction
        })
        if (!sessionId || !userId || !workflowId || !prompt || !customInstruction) {
            console.error("Missing required fields: sessionId, userId,  workflowId,  prompt or customInstruction");
            return res.status(400).json(
                new apiError(400, "Bad Request", "sessionId, userId, workflowId, prompt and customInstruction are required.")
            );
        }

        // store the user chat and store the job in database
        const [job, chat] = await Promise.all([
            storeNewJob(sessionId, workflowId, userId),
            storeChat(sessionId, {
                role: "human",
                content: prompt
            })
        ]);

        jobId = job.data.id;
        if (!jobId) {
            console.error("Failed to store job in the database");
            return res.status(500).json(
                new apiError(500, "Internal Server Error", "Failed to store job in the database")
            );
        }

        // sent response to poller
        res.status(200).json(
            new apiResponse(
                200,
                jobId,
                "Job stored successfully",
            )
        )

        if (files.length > 0) {
            console.log("Files received:", files);
            const form = new FormData();
            files.forEach((file) => {
                console.log("Appending file to form:", file.originalname);
                form.append('data', fs.createReadStream(file.path), file.originalname); // Ensure file stream is used
            });
            form.append('sessionId', sessionId);
            form.append('userId', userId);

            console.log("Form Data Prepared:", form);

            // generate knowledge graph api
            console.log("Sending request to Knowledge Graph API...");
            const knowledgeGraphResponse = await axios.post(`${envVariables.N8N_SERVER_URL}/multi-file-upload`, form, {
                headers: {
                    ...form.getHeaders(),
                },
                timeout: 1000 * 60 * 60, // 15 minutes timeout
            });

            console.log("Knowledge Graph API Response:", knowledgeGraphResponse.data);
            if (knowledgeGraphResponse.status !== 200) {
                console.error("Error in Knowledge Graph API response:", knowledgeGraphResponse.statusText);
                await logErrorForJob(jobId, JSON.stringify(knowledgeGraphResponse));
            }
            console.log("Knowledge Graph API Response:", knowledgeGraphResponse.data);
            // unlink files
            files.forEach((file) => {
                fs.unlink(file.path, (err) => {
                    if (err) {
                        console.error("Error deleting file:", err);
                    } else {
                        console.log("File deleted successfully:", file.path);
                    }
                });
            })
            // update user loader that file upload and vectorization is done
            await updateJobLoader(jobId, 1);
        }

        if (!files || files.length === 0) {

            await updateJobLoader(jobId, 1);


            let fileContext = "nothing here right now";
            try {
                const fileDataInstance = new FileUploadKnowledgeModule(sessionId, workflowId)
                // initialize file data module
                await fileDataInstance.init()
                // get all cluster`
                const cluster = await fileDataInstance.getAllCluster();

                const findingArea = await getFileDataClusterAgent(JSON.stringify(cluster.data), JSON.stringify(trimMessages), prompt)

                console.log(findingArea, "is finding area!!!")


                const fileKnowledgeStr = await fileDataInstance.fileKnowledge(findingArea || "get me large data from file")
                fileContext = fileKnowledgeStr
            } catch (error) {
                console.error("no file is uploaded")
            }

            await updateJobLoader(jobId, 3)
            console.log("No files provided. Using chat history as context.");
            const chatHistory = await getChatData(sessionId);
            console.log("Chat History:", chatHistory);

            const refinedChatHistory = chatHistory.map((chat) => ({
                type: chat.message.role,
                content: chat.message.content,
            }));

            const trimmedChat = await trimMessages(refinedChatHistory, 100000);
            console.log("Trimmed Chat:", trimmedChat);
            console.log("inside knowledge");
            // const knowledge = await getKnowledge(prompt, JSON.stringify(trimmedChat));
            // Generate final report
            console.log("generating final report...");
            const workflow = familyOfficeWorkflows.find((i) => i.id == Number(workflowId));
            const context = `
                <QuestionCurrent>${prompt}</QuestionCurrentEnd>
                <context>${JSON.stringify(trimmedChat)}</context>
                ### file data
                This is the file that the user has uploaded:
                It includes vector data chunks and file data knowledge graph.
                <FileData>
                ${JSON.stringify(fileContext) || "No Available"}
                <FileDataEnd>
            `;

            const finalReport = await familyOfficeFinalReportGeneration(
                workflow,
                "this is currently not available, directly answer this.",
                // JSON.stringify(knowledge),
                "this is currently not available, directly answer this.",
                context,
                taxprompt
            );

            console.log("Final Report:", finalReport);
            await updateJobLoader(jobId, 4);
            await storeAgenticSimulation(jobId, "No swarm responses", finalReport[0] || "not available");
            console.log("Final Report stored successfully.");
            return;
        }

        const chatHistory = await getChatData(sessionId);
        console.log("Chat History:", chatHistory);
        const refinedChatHistory = chatHistory.map((chat) => {
            return {
                type: chat.message.role,
                content: chat.message.content
            }
        });

        const trimmedChat = await trimMessages(refinedChatHistory, 100000)
        console.log("Trimmed Chat:", trimmedChat);

        const agenticSimulationResult = await familyOfficeDashboardAiModule(
            workflowId,
            sessionId,
            jobId,
            prompt,
            JSON.stringify(trimmedChat),
            customInstruction
        );

        console.log("Agentic Simulation Result:", agenticSimulationResult);

        await updateJobLoader(jobId, 3);
        await storeAgenticSimulation(jobId, agenticSimulationResult.swarmResponses.join(" "));

        // final report  
        const finalReport = await familyOfficeFinalReportGeneration(
            familyOfficeWorkflows.find(i => i.id == Number(workflowId)),
            agenticSimulationResult.finalResponseContextAn,
            JSON.stringify(agenticSimulationResult.knowledge),
            prompt,
            taxprompt
        )
        console.log("Final Report:", finalReport);
        await updateJobLoader(jobId, 4);
        await storeAgenticSimulation(jobId, agenticSimulationResult.swarmResponses.join(" "), finalReport[0] || "not available");
        console.log("Final Report stored successfully.");

    } catch (error) {
        // TODO: create function that helps client poller to identify error

        await logErrorForJob(jobId, error.message);
        console.error("Error in workflowDashboard:", error);

    }
}