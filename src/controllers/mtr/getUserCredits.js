import { getRedisData, setRedisData } from "../../db/connections/redis.js";
import { getUserCreditDeduction } from "../../db/services/MTR/getUserCreditDeduction.js";
import { getUserCreditsDb } from "../../db/services/MTR/getUserCredits.js";
import { getUserPayments } from "../../db/services/MTR/getUserPayments.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getUserCredits(req, res) {
    try {

        const id = req.user.id;

        if (!id) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "User ID is required.")
            );
        }
        const dbData = await getUserCreditsDb(id); // Assume this function fetches user credits from DB
        const totalGrantedLogs = await getUserPayments(id);
        const creditDeduct = await getUserCreditDeduction(id);
        dbData.usedCredits = creditDeduct.reduce((acc, curr) => acc + curr.creditsDeducted, 0);
        dbData.totalGrantedCredits = totalGrantedLogs.reduce((acc, curr) => acc + curr.creditsGranted, 0);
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