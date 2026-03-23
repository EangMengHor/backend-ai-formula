import { MTR_Status_Codes } from "../../services/mtrStatusCode.js";
import { apiError } from "../../services/rest/response/apiError.response.js";

export async function startTaxModule(req, res) {
    try {

        const { sessionId } = req.body;

        if (!sessionId) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "sessionId is required")
            );
        }

        


    } catch (error) {

        return res.status(MTR_Status_Codes.INTERNAL_SERVER_ERROR).json(
            new apiError(MTR_Status_Codes.INTERNAL_SERVER_ERROR, "error starting tax filling: " + error.message, error)
        );

    }
}