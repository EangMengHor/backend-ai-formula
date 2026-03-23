import { getDashboardRecommendataion } from "../../db/services/trigger/getDashboardRecommendation.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getDashboardRecommendationTrigger(req, res) {
    try {

        const { userId } = req.body;


        if (!userId) {
            return res.status(400).json(
                new apiError(400, "Bad Request: userId is required")
            );
        }

        const data = await getDashboardRecommendataion(userId)


        return res.status(200).json(
            new apiResponse(200, data || [], "Dashboard recommendations fetched successfully")
        );


    } catch (error) {

        console.error("Error fetching dashboard recommendation triggers:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error")
        );
    }
}