import { setRedisData } from "../../../../db/redis.js";
import { getFilesBySessionId } from "../../../../db/services/manus/getFilesBySessionId.js";
import { getTaskBySessionId } from "../../../../db/services/manus/getTaskBySessionId.js";
import { storeNewTask } from "../../../../db/services/manus/storeNewTask.js";
import { createNewTask } from "../../../manus/index.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

export async function startNewTask(req, res) {
    try {

        const { sessionId, prompt } = req.body;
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

        const files = await getFilesBySessionId(sessionId);

        const fileObject = [];


        for (const file of files) {
            fileObject.push({
                file_id: file.fileId,
                filename: file.fileName
            });
        }
        console.log('Files to be sent to Manus API:', fileObject);

        // create new task

        // check if there's an existing task for the session
        let prevTaskId = null;
        const existingSession = await getTaskBySessionId(sessionId);

        if (existingSession) {
            prevTaskId = existingSession.manus_task_id;
        }


        const manusTaskId = prevTaskId ? await createNewTask(prompt, fileObject, prevTaskId) : await createNewTask(prompt, fileObject);
        if (!manusTaskId) {
            throw new Error('Failed to create task in Manus API');
        }

        await setRedisData({
            key: `manus_task_${sessionId}`,
            value: { manusTaskId, files: files.map(f => f.fileName) },
            expirationInSeconds: 3600 // 1 hour
        })

        // store new task
        if (!prevTaskId) await storeNewTask(sessionId, manusTaskId);

        return res.status(200).json(
            new apiResponse(200, { taskId: manusTaskId, sessionId: sessionId }, 'New task started successfully.')
        );
    } catch (error) {
        console.error('Error starting new task:', error);
        return res.status(500).json(
            new apiError(500, null, 'Failed to start new task.' + error.message)
        )

    }
}