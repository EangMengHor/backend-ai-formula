import { getFilesBySessionId } from "../../db/services/manus/getFilesBySessionId.js";
import { getTaskBySessionId } from "../../db/services/manus/getTaskBySessionId.js";
import { getDeployedWebsitesBySessionId } from "../../db/services/manus/deployedWebsite.js";
import { getManusTaskData } from "../../services/manus/index.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { preprocessManusResponse } from "./preprocessManusResponse.js";


export async function pollTask(req, res) {
    try {

        const { sessionId } = req.body;
        const userId = req.user.id;

        if (!sessionId) {
            return res.status(400).json(
                new apiError(400, 'sessionId is required.')
            );
        }

        if (!userId) {
            return res.status(401).json(
                new apiError(401, 'Unauthorized: User ID is missing.')
            );
        }

        // Always fetch task from database to get the latest task ID
        const taskRecord = await getTaskBySessionId(sessionId);
        if (!taskRecord) {
            return res.status(404).json(
                new apiError(404, 'No task found for the provided sessionId.')
            );
        }
        const taskId = taskRecord.manus_task_id;
        // get files
        const filesData = await getFilesBySessionId(sessionId);
        const files = filesData.map(f => f.fileName);

        // Fetch deployed websites for this session
        let deployedWebsites = [];
        try {
            deployedWebsites = await getDeployedWebsitesBySessionId(sessionId);
            console.log(`[Poll Task] Found ${deployedWebsites.length} deployed websites for session ${sessionId}`);
        } catch (dbError) {
            console.error('[Poll Task] Error fetching deployed websites:', dbError.message);
            // Don't fail the request, just continue without deployed websites
        }

        console.log('Polling Manus task with ID:', taskId);
        const data = await getManusTaskData(taskId);
        if (!data) {
            throw new Error('No data returned from Manus API for taskId: ' + taskId);
        }

        // Preprocess the response into cleaner format
        const processedData = await preprocessManusResponse(data);

        return res.status(200).json({
            success: true,
            data: processedData,
            files,
            taskStatus: data.status,
            metadata: data.metadata,
            deployedWebsites: deployedWebsites.map(dw => ({
                chatIndex: dw.chatIndex,
                vercelLink: dw.vercel_link,
                websiteLink: dw.website_link,
                createdAt: dw.created_at
            }))
        });
    } catch (error) {

        console.error('Error polling task:', error);
        return res.status(500).json(
            new apiError(500, null, 'Failed to poll task.' + error.message)
        )

    }
}