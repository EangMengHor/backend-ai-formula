import axios from "axios";
import envVariables from "../../../../envConfig.js";
import fs from "fs";
import FormData from "form-data"; // Ensure correct FormData package is used
import { apiResponse } from "../../response/apiResponse.response.js";
import { logErrorForJob } from "../../../../db/services/familyOffice/logErrorForJob.js";
import { storeNewJob } from "../../../../db/services/familyOffice/storeNewJob.js";
import { updateJobLoader } from "../../../../db/services/familyOffice/updateJobLoader.js";
import { familyOfficeDashboardAiModule, familyOfficeFinalReportGeneration } from "../../../lang/chat/familyOfficeAgenticAutomationModule.js";
import { storeAgenticSimulation } from "../../../../db/services/familyOffice/storeAgenticSimulation.js";
import { familyOfficeWorkflows } from "../../../../constants.js";



export async function familyOfficeDashboard(req, res) {
    try {
        console.log("Request Body:", req.body);
        console.log("Request Files:", req.files);

        const { sessionId, userId, workflowId } = req.body;
        const files = req.files || [];
        const prompt = req.body?.prompt ? req.body?.prompt : "";
   
        if (!sessionId || !userId || !workflowId) {
            console.error("Missing required fields: sessionId, userId, or workflowId");
            return res.status(400).json({
                status: 400,
                message: "sessionId, userId and workflowId are required.",
            });
        }


        const data = await storeNewJob(sessionId, workflowId, userId);
        const jobId = data.data.id;
        if (data && jobId) {
            console.log("Job stored successfully with ID:", jobId);
            res.status(200).json(
                new apiResponse(
                    200,
                    jobId,
                    "Job stored successfully",
                )
            )
        }

        if (!files || files.length === 0) {
            console.error("No files provided in the request");
            const familyOfficeAgenticSimulationResults = await familyOfficeDashboardAiModule(workflowId, sessionId, jobId, prompt)

            const finalReport = await familyOfficeFinalReportGeneration
                (
                    familyOfficeWorkflows.find(i => i.id == Number(workflowId)),
                    familyOfficeAgenticSimulationResults.finalResponseContextAn,
                    JSON.stringify(familyOfficeAgenticSimulationResults.knowledge),
                    prompt
                )

            console.log("Final Report Generation Results:", finalReport);
            await updateJobLoader(jobId, 4);
            await storeAgenticSimulation(jobId, familyOfficeAgenticSimulationResults.swarmResponses.join(" "), finalReport[0] || "not available");

            return res.status(400).json({
                status: 400,
                message: "No files provided.",
            });
        }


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

        // start agentic simulation 

        const familyOfficeAgenticSimulationResults = await familyOfficeDashboardAiModule(workflowId, sessionId, jobId, prompt)
        console.log(familyOfficeAgenticSimulationResults);

        await updateJobLoader(jobId, 3);
        await storeAgenticSimulation(jobId, familyOfficeAgenticSimulationResults.swarmResponses.join(" "));
        // final report generation

        const finalReport = await familyOfficeFinalReportGeneration
            (
                familyOfficeWorkflows.find(i => i.id == Number(workflowId)),
                familyOfficeAgenticSimulationResults.finalResponseContextAn,
                JSON.stringify(familyOfficeAgenticSimulationResults.knowledge),
                prompt,
                workflowId == 83
            )

        console.log("Final Report Generation Results:", finalReport);
        await updateJobLoader(jobId, 4);
        await storeAgenticSimulation(jobId, familyOfficeAgenticSimulationResults.swarmResponses.join(" "), finalReport[0] || "not available");

        console.log("Final Report stored successfully.");

    } catch (error) {
        console.error("Error occurred:", error.message);
        console.error("Error Stack:", error.stack);
    
    }
}
