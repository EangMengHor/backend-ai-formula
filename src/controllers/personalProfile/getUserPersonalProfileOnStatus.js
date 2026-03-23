import { getUserPersonalProfileOnStatusDb } from "../../db/services/personalProfile/getUserPersonalProfileOnStatus.db.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { apiError } from "../../services/rest/response/apiError.response.js";

export async function getUserPersonalProfileOnStatus(req, res) {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res
        .status(400)
        .json(new apiError(400, "Bad Request", "userId is required."));
    }

    const isPersonalProfileOn = await getUserPersonalProfileOnStatusDb(userId);

    return res
      .status(200)
      .json(
        new apiResponse(
          200,
          { isPersonalProfileOn },
          "User isPersonalProfileOn Status Check Completed"
        )
      );
  } catch (error) {
    console.error("Error in getUserPersonalProfileOnStatus controller:", error);
    return res
      .status(500)
      .json(new apiError(500, "Internal Server Error", error.message));
  }
}
