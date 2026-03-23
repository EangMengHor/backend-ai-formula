import { getUserPersonalProfileDb } from "../../db/services/personalProfile/getUserPersonalProfile.db.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getUserPersonalProfile(req, res) {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json(new apiError(400, "User Id Not Provided"));
    }

    const personalProfile = await getUserPersonalProfileDb(userId);
    if (personalProfile) {
      return res
        .status(200)
        .json(
          new apiResponse(
            200,
            personalProfile,
            "User Personal Profile Fetched Successfully"
          )
        );
    }

    return res
      .status(400)
      .json(new apiError(400, "User Personal Profile Not Found"));
  } catch {
    return res.status(500).json(new apiError(500, "Internal Server Error"));
  }
}
