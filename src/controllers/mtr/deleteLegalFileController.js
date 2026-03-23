import { textAda002 } from "../../config/constants.js";
import { getFileOfChat } from "../../db/services/getFilesOfChat.js";
import { deletePineconeDocument, queryPinecone } from "../../services/pineconeStore.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function deleteLegalFileController(req, res) {
    try {
        const { sessionId } = req.body;

        if (!sessionId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Session ID is required")
            );
        }
        // Call the deleteLegalFiles service
        const sessionFile = await getFileOfChat(sessionId)

        const nameSpace = sessionFile?.namespace;
        // check if already removed
        const docs = await queryPinecone("a", 2, {
            namespace: nameSpace,
            embeddingModel: textAda002,
            indexName: "ai-formula-session-001"
        })
        if (docs?.length === 0) {
            return res.status(200).json(
                new apiResponse(200, null, "Legal file already deleted from system.")
            );
        }

        await deletePineconeDocument(sessionFile.namespace, "ai-formula-session-001")

        res.status(200).json(
            new apiResponse(200, null, "Legal file deletion process initiated successfully")
        );
    } catch (error) {
        console.error("Error in deleteLegalFileController:", error);
        res.status(500).json(
            new apiError(500, error?.message || "Internal Server Error")
        )
    }
}