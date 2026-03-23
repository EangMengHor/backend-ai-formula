import { deleteRedisData } from "../../db/connections/redis.js";
import { generatePresignedUrl } from "../../services/manus/index.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function fileUploadPresignedUrl(req, res) {
    try {
        const { fileName,sessionId } = req.body;
        const userId = req.user.id;

        if (!fileName) {
            return res.status(400).json(new apiError(400, 'fileName is required.'));
        }

        if (!userId) {
            return res.status(401).json(new apiError(401, 'Unauthorized: User ID is missing.'));
        }

        const url = await generatePresignedUrl(fileName);

        if (!url) {
            throw new Error('Failed to generate presigned URL from Manus API');
        }
        await deleteRedisData(`manus_task_${userId}`);
        return res.status(200).json(
            new apiResponse(200, { uploadUrl: url }, 'Presigned URL generated successfully.')
        );
    } catch (error) {
        console.error('Error generating presigned URL:', error);
        return res.status(500).json(new apiError(500, 'Failed to generate presigned URL.'));
    }
}