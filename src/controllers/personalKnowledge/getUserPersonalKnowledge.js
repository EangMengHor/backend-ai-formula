import { getUserHasPersonalKnowledge } from "../../db/services/personalKnowledge/getUserHasPersonalKnowledge.db.js";
import { getUserPersonalKnowledgeDb } from "../../db/services/personalKnowledge/getUserPersonalKnowledge.db.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { apiError } from "../../services/rest/response/apiError.response.js";

export async function getUserPersonalKnowledge(req, res) {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res
        .status(400)
        .json(new apiError(400, "Bad Request", "userId is required."));
    }

    const [hasFiles, collections] = await Promise.all([
      getUserHasPersonalKnowledge(userId),
      getUserPersonalKnowledgeDb(userId),
    ]);

    return res.status(200).json(
      new apiResponse(
        200,
        {
          hasFiles,
          collections,
        },
        "Personal knowledge check completed"
      )
    );
  } catch (error) {
    console.error("Error in getUserPersonalKnowledge controller:", error);
    return res
      .status(500)
      .json(new apiError(500, "Internal Server Error", error.message));
  }
}
