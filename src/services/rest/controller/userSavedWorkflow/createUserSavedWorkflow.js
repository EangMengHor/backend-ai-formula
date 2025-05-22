import { createUserSavedWorkflowDb } from "../../../../db/services/userSavedWorkflow/createUserSavedWorkflow.db.js";
import { apiResponse } from "../../response/apiResponse.response.js";
import { apiError } from "../../response/apiError.response.js";

export async function createUserSavedWorkflowController(req, res) {
  try {
    const workflowData = req.body;

    // Validate required fields
    if (!workflowData.userId) {
      return res
        .status(400)
        .json(new apiError(400, "Bad Request", "userId is required"));
    }

    // Create or update the profile
    const result = await createUserSavedWorkflowDb(workflowData);

    return res
      .status(201)
      .json(
        new apiResponse(201, result, "User WorkFlow is created successfully")
      );
  } catch (error) {
    console.error("Error in createUserSavedWorkflowController:", error);
    return res
      .status(500)
      .json(new apiError(500, "Internal Server Error", error.message));
  }
}
