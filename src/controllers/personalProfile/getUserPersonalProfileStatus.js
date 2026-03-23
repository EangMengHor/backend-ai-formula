import { getUserPersonalProfileStatusDb } from "../../db/services/personalKnowledge/getUserPersonalProfileStatus.db.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getUserPersonalProfileStatus(req, res) {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json(new apiError(400, "User Id Not Provided"));
    }

    const isPersonalProfileCompleted =
      await getUserPersonalProfileStatusDb(userId);
    if (typeof isPersonalProfileCompleted === "boolean") {
      return res
        .status(200)
        .json(
          new apiResponse(
            200,
            isPersonalProfileCompleted,
            "User Personal Profile Status Fetched Successfully"
          )
        );
    }

    return res
      .status(400)
      .json(new apiError(400, "User Personal Profile Status Not Found"));
  } catch {
    return res.status(500).json(new apiError(500, "Internal Server Error"));
  }
}
