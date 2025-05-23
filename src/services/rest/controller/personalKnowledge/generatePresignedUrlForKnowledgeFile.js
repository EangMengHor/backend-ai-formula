import { generatePreSignedUrlForKnowledgeFile } from "../../../../db/services/personalKnowledge/generatePreSignedUrlForKnowledgeFile.db.js";
import { apiResponse } from "../../response/apiResponse.response.js";
import { apiError } from "../../response/apiError.response.js";
 
export async function generatePresignedUrlForKnowledgeFileController(req, res) {
    try {
        const { userId, fileName, bucketName } = req.body;

        if (!userId || !fileName || !bucketName) {
            return res
                .status(400)
                .json(
                    new apiError(
                        400,
                        "Bad Request",
                        "userId, fileName, and bucketName are required."
                    )
                );
        }

        const result = await generatePreSignedUrlForKnowledgeFile({
            userId,
            fileName,
            bucketName,
        });

        return res
            .status(200)
            .json(
                new apiResponse(200, result, "Pre-signed URL generated successfully")
            );
    } catch (error) {
        console.error(
            "Error in generatePresignedUrlForKnowledgeFile controller:",
            error
        );
        return res
            .status(500)
            .json(new apiError(500, "Internal Server Error", error.message));
    }
}
