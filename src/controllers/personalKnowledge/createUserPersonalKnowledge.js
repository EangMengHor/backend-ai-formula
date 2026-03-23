import { createUserPersonalKnowledgeDb } from "../../db/services/personalKnowledge/createUserPersonalKnowledge.db.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function createUserPersonalKnowledge(req, res) {
  try {
    const { userId, collectionName } = req.body;
    if (!userId || !collectionName) {
      return res.status(400).json(new apiError(400, "Missing Required Fields"));
    }

    const collection = await createUserPersonalKnowledgeDb(
      userId,
      collectionName
    );
    if (collection) {
      return res
        .status(200)
        .json(
          new apiResponse(
            200,
            collection,
            "Knowledge Collection Created Successfully"
          )
        );
    }

    return res
      .status(400)
      .json(new apiError(400, "Failed to Create Knowledge Collection"));
  } catch {
    return res.status(500).json(new apiError(500, "Internal Server Error"));
  }
}
