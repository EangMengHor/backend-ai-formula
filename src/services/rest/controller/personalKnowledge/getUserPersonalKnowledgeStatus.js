import { getUserPersonaKnowledgeStatusDb } from "../../../../db/services/personalKnowledge/getUserPersonalKnowledgeStatus.db.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

export async function getUserPersonalKnowledgeStatus(req, res) {
    try {
        const { userId } = req.body;
        if (!userId) {
            return res.status(400).json(
                new apiError(400, "User Id Not Provided")
            )
        }

        const isPersonalKnowledgeOn = await getUserPersonaKnowledgeStatusDb(userId);
        if (typeof isPersonalKnowledgeOn === "boolean") {
            return res.status(200).json(
                new apiResponse(200, isPersonalKnowledgeOn, "User Personal Knowledge Status Fetched Successfully")
            )
        }

        return res.status(400).json(
            new apiError(400, "User Personal Knowledge Status Not Found")
        )



    }
    catch {
        return res.status(500).json(
            new apiError(500, "Internal Server Error")
        )

    }
}