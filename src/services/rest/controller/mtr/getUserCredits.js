import { getRedisData, setRedisData } from "../../../../db/redis.js";
import { getUserCreditsDb } from "../../../../db/services/MTR/getUserCredits.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

export async function getUserCredits(req, res) {
    try {

        const id = req.user.id;

        if (!id) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "User ID is required.")
            );
        }

        // get cache
        const data = await getRedisData(`mtr:userCredits:${id}`);

        if (data) {
            return res.status(200).json(
                new apiResponse(200, data, "User credits fetched successfully from cache.")
            );
        }

        const dbData = await getUserCreditsDb(id); // Assume this function fetches user credits from DB

        // store cache
        await setRedisData({
            key: `mtr:userCredits:${id}`,
            value: dbData,
            expiryInSeconds: 7200
        }); // Cache for 2 hours

        return res.status(200).json(
            new apiResponse(200, dbData, "User credits fetched successfully from database.")
        );

    } catch (error) {

        console.error("Error in getUserCredits controller:", error);
        res.status(500).json({
            success: false,
            message: "An error occurred while fetching user credits",
        });

    }
}