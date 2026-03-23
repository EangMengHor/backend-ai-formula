import { getJobsByUserId } from "../../db/services/taxFilling/getJobsByUserId.js";
import { MTR_Status_Codes } from "../../services/mtrStatusCode.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getUserTaxFilling(req, res) {
    try {
        const userId = req.user.id;
        if (!userId) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "Invalid user ID")
            );
        }
        const data = await getJobsByUserId(userId);
        return res.status(MTR_Status_Codes.SUCCESS).json(
            new apiResponse(MTR_Status_Codes.SUCCESS, data, "User tax fillings retrieved successfully")
        );
    } catch (error) {
        return res.status(MTR_Status_Codes.INTERNAL_SERVER_ERROR).json(
            new apiError(MTR_Status_Codes.INTERNAL_SERVER_ERROR, "error getting user tax fillings: " + error.message, error)
        )
    }
}