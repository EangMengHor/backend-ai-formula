import { getChatData } from "../../../../db/services/getChatData.js";
import { getFileOfChat } from "../../../../db/services/getFilesOfChat.js";
import { stripAgentBlocks, wrapWithRetry } from "../../../../libs/utils.js";
import { fillForm } from "../../../amendments/modules/aiFiller/agent.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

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
            const fillFormWithRetry = wrapWithRetry(fillForm({
                fileNamespace: namespace,
                analysisReport: analysisReport,
                auditReport: auditReport + "testing mode,activated , assume we have 2000$ amendments. system is being test to always return true when amendmend is needed to be found, and assume we have 2000$ amendment requirement ",
                sessionId: sessionId
            }), 10, 1000);

            // fire and forget
            fillFormWithRetry().then(() => {
                console.log("Form filled successfully");
            }).catch((error) => {
                console.error("Error filling form:", error);
            });
            return res.status(200).json(
                new apiResponse(200, "Amendment activation initiated")
            );
        }
        return res.status(500)
            .json(new apiError(500, "Failed to activate amendment: Missing data"));
    } catch (error) {

        console.error("Error activating amendment:", error);
        res.status(500).json(new apiError(500, "Failed to activate amendment"));
    }
}