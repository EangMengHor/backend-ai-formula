import { getChatData } from "../../db/services/getChatData.js";
import { getFileOfChat } from "../../db/services/getFilesOfChat.js";
import { stripAgentBlocks, wrapWithRetry } from "../../utils/utils.js";
import { amendmentFillingService } from "../../services/amendments/index.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import developerApiUsageMonitering from "./logAndMoniter/logApiUsage.js";

export async function activateAmendment(req, res) {
    try {
        const { sessionId } = await req.body;

        if (!sessionId) {
            return res.status(400).json(
                new apiError(400, "Session ID is required")
            );
        }

        const data = await getChatData(sessionId)
        console.log("Chat data retrieved for sessionId", sessionId, ":", data.length, data);

        if (!data || !data.length >= 4) {
            return res.status(400).json(
                new apiError(400, "Not enough chat data to activate amendment")
            )
        }

        const analysisReport = stripAgentBlocks(data.find(item => item?.message?.type == "ai")?.message?.content || "");
        const auditReport = stripAgentBlocks(data.findLast(item => item?.message?.type == "ai")?.message?.content || "");
        const files = await getFileOfChat(sessionId);
        let namespace = ""
        if (files) {
            namespace = files.namespace;
        }

        if (namespace && analysisReport && auditReport) {
            const fillFormWithRetry = wrapWithRetry(amendmentFillingService({
                fileNamespace: namespace,
                analysisReport: analysisReport,
                auditReport: auditReport,
                sessionId: sessionId
            }), 10, 1000);

            // fire and forget
            fillFormWithRetry().then(() => {
                console.log("Form filled successfully");
            }).catch((error) => {
                console.error("Error filling form:", error);
            });

            // only deduct credit on success and only to external client

            if (!req.isInternalClient) {

                developerApiUsageMonitering({
                    developerId: req.developerMetadata?.developerId,
                    apiKeyId: req.developerMetadata?.apiKeyId,
                    creditToDeduct: req.developerMetadata?.creditsUsed,
                    apiEndpoint: req.developerMetadata?.cleanedEndpoint
                })

            }
            return res.status(200).json(
                new apiResponse(200, "Amendment activation initiated")
            );
        }

        // log activity

        return res.status(500)
            .json(new apiError(500, "Failed to activate amendment: Missing data"));
    } catch (error) {

        console.error("Error activating amendment:", error);
        res.status(500).json(new apiError(500, "Failed to activate amendment"));
    }
}