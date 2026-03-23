import { getChatSessionData } from "../../db/services/exploitationStore/getChatSessionData.js";
import { renameChatThread } from "../../db/services/sidebar/renameChatThread.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function updateChatThreadName(req, res) {
    try {
        const { sessionId, newChatName } = req.body;

        if (!sessionId || !req.user?.id) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Session ID and User ID are required")
            );
        }

        const existingChatThread = await getChatSessionData(sessionId);

        if (!existingChatThread) {
            return res.status(404).json(
                new apiError(404, "Not Found", "Chat thread not found")
            );
        }

        console.log("Existing Chat Thread:", existingChatThread, req.user.id);
        if (existingChatThread.userid !== req.user.id) {
            return res.status(403).json(
                new apiError(403, "Forbidden", "You do not have permission to update this chat thread")
            );
        }

        const updatedChatThread = await renameChatThread(sessionId, newChatName);
        if (!updatedChatThread) {
            return res.status(500).json(
                new apiError(500, "Internal Server Error", "Failed to update chat thread name")
            );
        }
        return res.status(200).json(
            new apiResponse(200, updatedChatThread, "Chat thread name updated successfully",)
        );
    } catch (error) {

        return res.status(500).json(
            new apiError(500, error?.message || "Internal Server Error")
        )

    }
}