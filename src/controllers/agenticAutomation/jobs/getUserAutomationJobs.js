import { getAllAutomationOfUser } from "../../../db/services/agenticAutomation/getAllAutomationOfUser.js";
import { apiResponse } from "../../../services/rest/response/apiResponse.response.js";

export async function getUserAutomationJob(req, res) {
  try {
    const userId = req.user.id;

    if (userId === undefined || userId === null) {
      return res.status(401).json({
        error: "User ID is required",
      });
    }

    const automationJobs = await getAllAutomationOfUser(userId);

    if (automationJobs.length === 0) {
      return res
        .status(200)
        .json(
          new apiResponse(
            200,
            [],
            "You don't have any automation jobs. Tell ARX to create one!"
          )
        );
    }

    return res
      .status(200)
      .json(
        new apiResponse(
          200,
          automationJobs,
          "Automation jobs retrieved successfully"
        )
      );
  } catch (error) {
    console.error("Error in getUserAutomationJob:", error);
    return res
      .status(500)
      .json(
        new apiResponse(
          200,
          [],
          "Failed to retrieve automation jobs: " + error.message
        )
      );
  }
}
