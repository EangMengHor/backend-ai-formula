import { getUserPersonalKnowledgeFiles } from "../../../../db/services/personalKnowledge/getUserPersonalKnowledgeFiles.db.js";
import { apiResponse } from "../../response/apiResponse.response.js";
import { apiError } from "../../response/apiError.response.js";

export async function getUserPersonalKnowledgeFilesController(req, res) {
    try {
        const { userId } = req.params;

        if (!userId) {
            return res
                .status(400)
                .json(new apiError(400, "Bad Request", "userId is required."));
        }

        const files = await getUserPersonalKnowledgeFiles(userId);

        return res
            .status(200)
            .json(
                new apiResponse(
                    200,
                    files,
                    "Personal knowledge files retrieved successfully"
                )
            );
    } catch (error) {
        console.error("Error in getUserPersonalKnowledgeFiles controller:", error);
        return res
            .status(500)
            .json(new apiError(500, "Internal Server Error", error.message));
    }
}
