import { getUserSavedWorkflowByUserIdDb } from "../../db/services/userSavedWorkflow/getUserSavedWorkflow.db.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getUserSavedWorkflow(req, res) {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json(new apiError(400, "User Id Not Provided"));
    }

    const userSavedWorkflow = await getUserSavedWorkflowByUserIdDb(userId);
    if (userSavedWorkflow) {
      return res
        .status(200)
        .json(
          new apiResponse(
            200,
            userSavedWorkflow,
            "User Saved Workflow Fetched Successfully"
          )
        );
    }

    return res
      .status(400)
      .json(new apiError(400, "User Saved Workflow Not Found"));
  } catch {
    return res.status(500).json(new apiError(500, "Internal Server Error"));
  }
}
