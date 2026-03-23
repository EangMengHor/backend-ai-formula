import { deleteUserPersonalKnowledgeDb } from "../../db/services/personalKnowledge/deleteUserPersonalKnowledge.db.js";
import { validateCollectionOwnership } from "../../db/services/personalKnowledge/validateCollectionOwnership.db.js";
import { deletePineconeDocument } from "../../services/pineconeStore.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function deleteUserPersonalKnowledge(req, res) {
    try {
        const { collectionId, userId } = req.params;

        if (!collectionId || !userId) {
            return res.status(400).json(new apiError(400, "Missing Required Fields"));
        }

        // Validate collection ownership
        const isOwner = await validateCollectionOwnership(collectionId, userId);
        if (!isOwner) {
            return res
                .status(403)
                .json(new apiError(403, "Not authorized to delete this collection"));
        }

        const deleted = await deleteUserPersonalKnowledgeDb(collectionId, userId);

        const deleteVectorStore = await deletePineconeDocument(`${collectionId}VDB`, 'ai-formula-session-001')
        if (deleted) {
            return res
                .status(200)
                .json(
                    new apiResponse(
                        200,
                        null,
                        "Knowledge Collection Deleted Successfully"
                    )
                );
        }

        return res
            .status(400)
            .json(new apiError(400, "Knowledge Collection Not Found"));
    } catch (error) {
        console.error("Error in deleteUserPersonalKnowledge:", error);
        return res.status(500).json(new apiError(500, "Internal Server Error"));
    }
}
