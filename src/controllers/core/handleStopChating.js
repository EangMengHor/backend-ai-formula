import { deleteRedisData, getRedisData, setRedisData } from "../../db/connections/redis.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function handleStopChating(req, res) {
    try {
        const { conversationId } = req.body;


        if (!conversationId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Conversation ID is required")
            );
        }

        const abortObj = await getRedisData(`conversation:${conversationId}`);

        if (!abortObj || abortObj.isAbort) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "No active chat session found for this conversation ID or it has already been stopped.")
            );
        }

        // Set the isAbort flag to true to stop the chat session
        await setRedisData({
            key: `conversation:${conversationId}`,
            value: { isAbort: true },
            expiryInSeconds: 60 * 60 // 1 hour
        });
        await deleteRedisData(`replyMessage:${conversationId}`); // Clear any cached reply messages for this conversation
        return res.status(200).json(
            new apiResponse(
                200,
                { conversationId },
                "Chat session stopped successfully."
            )
        );

    } catch (error) {
        console.error("Error stopping chat session:", error);
        return res.status(500).json(
            new apiError(500, error?.message || "Internal Server Error")
        );

    }
}