import axios from "axios";
import { MTR_Status_Codes } from "../../services/mtrStatusCode.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import envVariables from "../../config/envConfig.js";
import { v4 as uuidv4 } from 'uuid';
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function createMtrNewSession(req, res) {
    try {
        const response = await axios.post(`${envVariables.N8N_SERVER_URL}/create-new-chat`, {
            prompt: "hi",
            userId: req.user.id,
            sessionId: uuidv4()
        })

        return res.status(MTR_Status_Codes.SUCCESS).json(
            new apiResponse(MTR_Status_Codes.SUCCESS, {
                sessionId:response.data[0].sessionid
            }, "New MTR session created successfully")
        );
    } catch (error) {
        console.error("Error in createMtrNewSession:", error);
        return res.status(MTR_Status_Codes.INTERNAL_SERVER_ERROR).json(
            new apiError(MTR_Status_Codes.INTERNAL_SERVER_ERROR, "Internal Server Error", "An error occurred while creating a new MTR session")
        );
    }
}