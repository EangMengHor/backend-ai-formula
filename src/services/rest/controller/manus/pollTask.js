import { getRedisData, setRedisData } from "../../../../db/redis.js";
import { getFilesBySessionId } from "../../../../db/services/manus/getFilesBySessionId.js";
import { getTaskBySessionId } from "../../../../db/services/manus/getTaskBySessionId.js";
import { getManusTaskData } from "../../../manus/index.js";
import { apiError } from "../../response/apiError.response.js";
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
        let taskId = null;
        let files = [];
        const cache = await getRedisData(`manus_task_${sessionId}`);
        if (!cache) {
            console.log('No cache found for sessionId:', sessionId);
            const obj = await getTaskBySessionId(sessionId);
            const filesData = await getFilesBySessionId(sessionId);
            console.log('Files associated with sessionId:', filesData);
            if (!obj) {
                return res.status(404).json(
                    new apiError(404, 'No task found for the provided sessionId.')
                );
            }
            console.log('Existing task found in DB:', obj);
            taskId = obj.manus_task_id;
            files = filesData.map(f => f.fileName);
            await setRedisData({
                key: `manus_task_${sessionId}`,
                value: { manusTaskId: taskId, files: filesData.map(f => f.fileName) },
                expirationInSeconds: 3600 // 1 hour
            })

        }
        else {
            taskId = cache.manusTaskId;
            files = cache?.files || [];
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
            metadata: data.metadata
        });


    } catch (error) {

        console.error('Error polling task:', error);
        return res.status(500).json(
            new apiError(500, null, 'Failed to poll task.' + error.message)
        )

    }
}