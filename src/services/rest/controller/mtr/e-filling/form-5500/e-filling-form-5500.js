import { getChatData } from "../../../../../../db/services/getChatData";
import { getFileOfChat } from "../../../../../../db/services/getFilesOfChat";
import { MTR_Status_Codes } from "../../../../../mtrStatusCode";
import { apiError } from "../../../../response/apiError.response";

export async function eFillingForm5500(req, res) {
    try {

        const { sessionId } = req.body;


        if (!sessionId) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "Bad Request", "Session ID is required")
            );
        }

        const chat = await getFileOfChat(sessionId);
        if (!chat) {
            return res.status(MTR_Status_Codes.NOT_FOUND).json(
                new apiError(MTR_Status_Codes.NOT_FOUND, "Not Found", "No chat data found for the provided session ID")
            );
        }

        const namespace = chat.namespace;

        



    } catch (error) {

        console.error("Error in eFillingForm5500:", error);
        return res.status(500).json(
            new apiError(MTR_Status_Codes.INTERNAL_SERVER_ERROR, "Internal Server Error", "An error occurred while processing Form 5500 e-filing")
        );

    }
}