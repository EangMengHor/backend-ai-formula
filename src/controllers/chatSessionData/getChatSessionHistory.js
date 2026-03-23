import { getChatSessionHistoryDb } from "../../db/services/chatSessionData/getChatSessionHistory.db.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getChatSessionHistory(req, res) {
  try {
    const { page, limit, userId } = req.body;
    console.log("page", page);
    console.log("limit", limit);
    console.log("userId", userId);
    if (!page || !limit || !userId) {
      return res.status(400).json(new apiError(400, "User Id Not Provided"));
    }

    const chatSessionHistory = await getChatSessionHistoryDb(
      page,
      limit,
      userId
    );
    if (chatSessionHistory) {
      return res
        .status(200)
        .json(
          new apiResponse(
            200,
            chatSessionHistory,
            "Chat Session History Fetched Successfully"
          )
        );
    }

    return res
      .status(400)
      .json(new apiError(400, "Chat Session History Not Found"));
  } catch {
    return res.status(500).json(new apiError(500, "Internal Server Error"));
  }
}
