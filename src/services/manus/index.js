import axios from "axios";
// import envVariables from "../../envConfig.js";
const envVariables = {
    MANUS_API_KEY: "sk-e3CJ2xntNNiWTrqvkcnS0JVQXCxE4dhvEmDL2ZmKuA3WdJinfRfA6XcQ98MXqDYazDluUF3sIq9UGA3UdRufAncHJaQB"
}
const MANUS_ENDPOINT = 'https://api.manus.ai/v1';

const header = {
    'Content-Type': 'application/json',
    'API_KEY': envVariables.MANUS_API_KEY
}

export async function createNewTask(prompt, fileObject, taskId) {
    try {
        console.log(taskId ? {
            prompt: prompt,
            attachments: fileObject,
            agentProfile: "manus-1.6",
            taskId: taskId
        } : {
            prompt: prompt,
            attachments: fileObject,
            agentProfile: "manus-1.6"
        })
        const response = await axios.post(`${MANUS_ENDPOINT}/tasks`, taskId ? {
            prompt: prompt,
            attachments: fileObject,
            agentProfile: "manus-1.6",
            taskId: taskId
        } : {
            prompt: prompt,
            attachments: fileObject,
            agentProfile: "manus-1.6"
        }, {
            headers: header
        })

        if (!response.data.task_id || response.status !== 200) {
            throw new Error('No task ID returned from Manus API');
        }

        // update name
        const update = await axios.put(`${MANUS_ENDPOINT}/tasks/${response.data.task_id}`, {
            title: `ARX-site-task { ${response.data.task_title} }`
        }, {
            headers: header
        })
        console.log(`Task title updated for task ID: `, update.data);

        return response.data.task_id;
    } catch (error) {
        throw new Error('Failed to create new task: ' + error.message);
    }
}

export async function generatePresignedUrl(fileName) {
    try {
        const presignedUrl = await axios.post(`${MANUS_ENDPOINT}/files`, {
            filename: fileName
        }, {
            headers: header
        })
        if (!presignedUrl.data.upload_url || presignedUrl.status !== 200) {
            throw new Error('No upload URL returned from Manus API');
        }
        return presignedUrl.data.upload_url;
    } catch (error) {
        throw new Error('Failed to generate presigned URL: ' + error.message);
    }
}


export async function getManusTaskData(taskId) {
    try {

        const response = await axios.get(`${MANUS_ENDPOINT}/tasks/${taskId}`, {
            headers: header
        })

        if (!response || response.status !== 200) {
            throw new Error('Failed to retrieve task data from Manus API');
        }

        return response.data;
    } catch (error) {
        throw new Error('Failed to get task data: ' + error.message);
    }
}

