import { uploadPersonalKnowledgeFile } from "../../db/services/personalKnowledge/uploadPersonalKnowledgeFile.db.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { apiError } from "../../services/rest/response/apiError.response.js";

export async function uploadPersonalKnowledge(req, res) {
  try {
    // Check for required fields
    const { userId, collectionId, filePath, password } = req.body;
    console.log(filePath, "file path is here");
    if (!userId || !filePath) {
      return res
        .status(400)
        .json(
          new apiError(400, "Bad Request", "userId and filePath are required.")
        );
    }

    // Upload the file using the service function
    const result = await uploadPersonalKnowledgeFile(
      userId,
      collectionId,
      filePath,
      "arx-society-file-queue",
      password
    );

    // Return success response
    return res
      .status(200)
      .json(
        new apiResponse(
          200,
          result,
          "File metadata saved successfully and queued for processing"
        )
      );
  } catch (error) {
    console.error("Error in uploadPersonalKnowledge controller:", error);
    return res
      .status(500)
      .json(new apiError(500, "Internal Server Error", error.message));
  }
}
