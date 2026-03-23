import { updateUserPersonalKnowledgeDb } from "../../db/services/personalKnowledge/updateUserPersonalKnowledge.db.js";
import { validateCollectionOwnership } from "../../db/services/personalKnowledge/validateCollectionOwnership.db.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { apiError } from "../../services/rest/response/apiError.response.js";

export async function updateUserPersonalKnowledge(req, res) {
  try {
    const { collectionId, userId } = req.params;
    const { collectionName } = req.body;

    if (!collectionId || !userId || !collectionName) {
      return res
        .status(400)
        .json(
          new apiError(
            400,
            "Bad Request",
            "collectionId, userId and collectionName are required."
          )
        );
    }

    // Validate collection ownership
    const isOwner = await validateCollectionOwnership(collectionId, userId);
    if (!isOwner) {
      return res
        .status(403)
        .json(new apiError(403, "Not authorized to update this collection"));
    }

    const updatedCollection = await updateUserPersonalKnowledgeDb(
      collectionId,
      userId,
      collectionName
    );

    return res
      .status(200)
      .json(
        new apiResponse(
          200,
          updatedCollection,
          "Knowledge collection updated successfully"
        )
      );
  } catch (error) {
    console.error("Error in updateUserPersonalKnowledge:", error);
    return res
      .status(500)
      .json(new apiError(500, "Internal Server Error", error.message));
  }
}
