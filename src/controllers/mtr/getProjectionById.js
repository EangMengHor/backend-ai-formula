import { getProjectionByIdDb } from "../../db/services/MTR/getProjectionById.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getProjectionById(req, res) {
    try {
        const { projectionId } = req.params;

        if (!projectionId) {
            return res.status(400).json(
                new apiError(400, "Projection ID is required", "Bad Request")
            );
        }

        const data = await getProjectionByIdDb(projectionId);

        return res.status(200).json(
            new apiResponse(200, data, "Projection data fetched successfully")
        );
    } catch (error) {

        console.error("Error in getProjectionById service:", error);
        throw error;

    }
}