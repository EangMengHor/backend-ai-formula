import { storeNewJob } from "../../../../db/services/familyOffice/storeNewJob.js";
import { storeChat } from "../../../../db/services/storeChats.js";
import { apiError } from "../../response/apiError.response.js";
import { v4 as uuid } from "uuid";
import { apiResponse } from "../../response/apiResponse.response.js";
import { getChatData } from "../../../../db/services/getChatData.js";
import { trimMessages } from "../../../../chatHistoryTokenLimiter.js";
import { familyOfficeWorkflows, taxDocument, taxprompt } from "../../../../constants.js";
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
import pLimit from "p-limit";


export async function workflowDashboard(req, res) {
    let jobId;


    try {
        const { sessionId, userId, workflowId, prompt } = req.body;
        // const sessionId = uuid()
        // const userId = uuid()
        // const workflowId = 83
        // // const prompt = "analyze this tax return"
        const customInstruction = taxprompt
        const files = req.files || [];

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

        // if (files.length > 0) {
        //     console.log("Files received:", files);
        //     const form = new FormData();
        //     files.forEach((file) => {
        //         console.log("Appending file to form:", file.originalname);
        //         form.append('data', fs.createReadStream(file.path), file.originalname); // Ensure file stream is used
        //     });
        //     form.append('sessionId', sessionId);
        //     form.append('userId', userId);

        //     console.log("Form Data Prepared:", form);

        //     // generate knowledge graph api
        //     console.log("Sending request to Knowledge Graph API...");
        //     const knowledgeGraphResponse = await axios.post(`${envVariables.N8N_SERVER_URL}/multi-file-upload`, form, {
        //         headers: {
        //             ...form.getHeaders(),
        //         },
        //         timeout: 1000 * 60 * 60, // 15 minutes timeout
        //     });

        //     console.log("Knowledge Graph API Response:", knowledgeGraphResponse.data);
        //     if (knowledgeGraphResponse.status !== 200) {
        //         console.error("Error in Knowledge Graph API response:", knowledgeGraphResponse.statusText);
        //         await logErrorForJob(jobId, JSON.stringify(knowledgeGraphResponse));
        //     }
        //     console.log("Knowledge Graph API Response:", knowledgeGraphResponse.data);
        //     // unlink files
        //     files.forEach((file) => {
        //         fs.unlink(file.path, (err) => {
        //             if (err) {
        //                 console.error("Error deleting file:", err);
        //             } else {
        //                 console.log("File deleted successfully:", file.path);
        //             }
        //         });
        //     })
        //     // update user loader that file upload and vectorization is done
        //     await updateJobLoader(jobId, 1);
        // }

        // if (!files || files.length === 0) {

        //     await updateJobLoader(jobId, 1);


        //     let fileContext = "nothing here right now";
        //     try {
        //         const fileDataInstance = new FileUploadKnowledgeModule(sessionId, workflowId)
        //         // initialize file data module
        //         await fileDataInstance.init()
        //         // get all cluster`
        //         const cluster = await fileDataInstance.getAllCluster();

        //         const findingArea = await getFileDataClusterAgent(JSON.stringify(cluster.data), JSON.stringify(trimMessages), prompt)

        //         console.log(findingArea, "is finding area!!!")


        //         const fileKnowledgeStr = await fileDataInstance.fileKnowledge(findingArea || "get me large data from file")
        //         fileContext = fileKnowledgeStr
        //     } catch (error) {
        //         console.error("no file is uploaded")
        //     }

        //     await updateJobLoader(jobId, 3)
        //     console.log("No files provided. Using chat history as context.");
        //     const chatHistory = await getChatData(sessionId);
        //     console.log("Chat History:", chatHistory);

        //     const refinedChatHistory = chatHistory.map((chat) => ({
        //         type: chat.message.role,
        //         content: chat.message.content,
        //     }));

        //     const trimmedChat = await trimMessages(refinedChatHistory, 100000);
        //     console.log("Trimmed Chat:", trimmedChat);
        //     console.log("inside knowledge");
        //     // const knowledge = await getKnowledge(prompt, JSON.stringify(trimmedChat));
        //     // Generate final report
        //     console.log("generating final report...");
        //     const workflow = familyOfficeWorkflows.find((i) => i.id == Number(workflowId));
        //     const context = `
        //         <QuestionCurrent>${prompt}</QuestionCurrentEnd>
        //         <context>${JSON.stringify(trimmedChat)}</context>
        //         ### file data
        //         This is the file that the user has uploaded:
        //         It includes vector data chunks and file data knowledge graph.
        //         <FileData>
        //         ${JSON.stringify(fileContext) || "No Available"}
        //         <FileDataEnd>
        //     `;

        //     const finalReport = await familyOfficeFinalReportGeneration(
        //         workflow,
        //         "this is currently not available, directly answer this.",
        //         // JSON.stringify(knowledge),
        //         "this is currently not available, directly answer this.",
        //         context,
        //         taxprompt
        //     );

        //     console.log("Final Report:", finalReport);
        //     await updateJobLoader(jobId, 4);
        //     await storeAgenticSimulation(jobId, "No swarm responses", finalReport[0] || "not available");
        //     console.log("Final Report stored successfully.");
        //     return;
        // }


        const limit = pLimit(10);

         await Promise.all(
            files.map((file) =>
                limit(async () => {
                    const form = new FormData();
                    form.append('data0', fs.createReadStream(file.path), file.originalname);
                    form.append('sessionId', sessionId);

                    try {
                        const response = await axios.post(`${envVariables.N8N_SERVER_URL}/tax-file-upload`, form, {
                            headers: {
                                ...form.getHeaders(),
                            },
                            timeout: 1000 * 60 * 40, // 15 minutes timeout
                        });
                        console.log(`File ${file.originalname} uploaded successfully:`, response.data);
                        return response.data;
                    } catch (error) {
                        console.error(`Error uploading file ${file.originalname}:`, error.message);
                        throw error;
                    }
                })
            )
        );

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