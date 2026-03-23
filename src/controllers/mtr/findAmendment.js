import { getFileNameBySessionId } from "../../db/services/getFileNameBySessionId.js";
import { getFileOfChat } from "../../db/services/getFilesOfChat.js";
import { MTR_Status_Codes } from "../../services/mtrStatusCode.js";
import handleSSEChat from "../../services/socket/main.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { analysisPrompt, auditPrompt } from "../utils/amendmentFindingPrompt.js";
import developerApiUsageMonitering from "./logAndMoniter/logApiUsage.js";

export async function findAmendment(req, res) {
    try {

        const { sessionId, type, analysisResponse } = req.body;
        const validType = ["analysis", "audit"];

        if (!sessionId || !type) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "Bad Request", "Both 'sessionId' and 'type' are required.")
            );
        }
        const files = await getFileNameBySessionId(sessionId);
        console.log(files)
        if (!files || files.length === 0) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "Bad Request", "No legal files found for the provided 'sessionId'. check if this is correct sessionId.")
            );
        }
        if (!validType.includes(type)) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "Bad Request", `'type' must be one of the following: ${validType.join(", ")}`)
            );
        }

        if (type == "audit" && !analysisResponse) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "Bad Request", "'analysisResponse' is required when 'type' is 'audit'.")
            );
        }
        if (type === "audit" && analysisResponse?.trim().length < 1000) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "Bad Request", "'analysisResponse' must be at least 1000 characters long to ensure sufficient detail for audit.")
            );
        }


        const request = {
            prompt: type === "analysis" ? analysisPrompt : auditPrompt(analysisResponse),
            sessionId: sessionId,
            mode: "quick",
            isSwarm: true,
            swarmIds: [],
            isAutoSwarm: true,
            workflowId: null,
            collectionIds: null,
            intentModel: ["mtr"]
        }
        req.body = request;
        // this api handles sse response with connection  closing 
        // only deduct credit on success and only to external client

        if (!req.isInternalClient) {

            developerApiUsageMonitering({
                developerId: req.developerMetadata?.developerId,
                apiKeyId: req.developerMetadata?.apiKeyId,
                creditToDeduct: req.developerMetadata?.creditsUsed,
                apiEndpoint: req.developerMetadata?.cleanedEndpoint
            })

        }
        await handleSSEChat(req, res);

    } catch (error) {

        console.error("Error in findAmendment controller:", error);
        return res.status(MTR_Status_Codes.INTERNAL_SERVER_ERROR).json(
            new apiError(MTR_Status_Codes.INTERNAL_SERVER_ERROR, "Internal Server Error", error?.message || "An unexpected error occurred while finding amendment.")
        )

    }
}