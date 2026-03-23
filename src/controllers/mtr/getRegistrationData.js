import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { validateRegistrationId } from "./validateRegistrationId.js";

export async function getRegistrationData(req, res) {
    try {

        const { registrationId } = req.body;

        if (!registrationId || typeof registrationId !== 'string') {
            return res.status(400).json(
                new apiError(400, "Bad Request", "registrationId is required and must be a string.")
            );
        }

        const validationData = await validateRegistrationId(registrationId, {
            maxValidation: 1000 * 60 * 60 * 24 * 7 // 7 days
        });


        return res.status(200).json(
            new apiResponse(200, {
                id: validationData.id,
                maskedEmail: validationData.maskedEmail,
                isAlreadyUsed: validationData.isAlreadyUsed,
                isExpired: validationData.isExpired,
            }, "Registration data retrieved successfully.")
        )
    } catch (error) {

        console.error("Error in getRegistrationData:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Erro")
        )
    }
}