import { storeMessageBatch } from "../../db/services/voiceToVoice/storeMessageBatch.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function storeMessages(req, res) {
    try {
        const { sessionId, messageChunks } = req.body;
        if (!sessionId || !messageChunks || !Array.isArray(messageChunks)) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Session ID and message chunks are required")
            );
        }
        const dbStore = await storeMessageBatch(sessionId, messageChunks);
        if (!dbStore || dbStore.length === 0) {
            return res.status(500).json(
                new apiError(500, "Internal Server Error", "Failed to store messages in the database")
            );
        }

        console.log("Messages stored successfully:", dbStore);

        return res.status(200).json(
            new apiResponse(200, {}, "Messages stored successfully")
        )

    } catch (error) {

        console.error("Error storing messages:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", "Failed to store messages")
        );

    }
}