import { deleteRedisData } from "../../../../db/redis.js";
import { toggleUserPersonalKnowledgeStatusDb } from "../../../../db/services/personalKnowledge/toggleUserPersonalKnowledgeStatus.db.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

export async function toggleUserPersonalKnowledgeStatus(req, res) {
    try {
        const { userId, toggleValue } = req.body;
        console.log("Request Body:", req.body);
        if (!userId || typeof toggleValue !== "boolean" || userId === undefined || toggleValue === undefined) {
            return res.status(400).json(
                new apiError(400, "User Id Not Provided")
            )
        }
        if (typeof toggleValue !== "boolean") {
            return res.status(400).json(
                new apiError(400, "Toggle Value Must Be Boolean")
            )
        }

        const newUserData = await toggleUserPersonalKnowledgeStatusDb(userId, toggleValue);
        if (newUserData) {
            return res.status(200).json(
                new apiResponse(200, newUserData, "User Personal Knowledge Status Updated Successfully")
            )
        }
        await deleteRedisData(`userPersonalProfile:${userId}`);
        return res.status(400).json(
            new apiError(400, "User Personal Knowledge Status Not Found")
        )
    } catch (error) {
        return res.status(500).json(
            new apiError(500, "Internal Server Error")
        )
    }
}