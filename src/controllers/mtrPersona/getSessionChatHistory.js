import { getSessionChats } from "../../db/services/mtrPersona/getSessionChats.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getSessionChatHistory(req, res) {
    try {
        const { sessionId } = req.body;

        if (!sessionId || typeof sessionId !== "string" || sessionId.trim() === "") {
            return res.status(400).json(
                new apiError(400, "Bad Request", "The 'sessionId' field is required and must be a non-empty string.")
            );
        }

        const chats = await getSessionChats(sessionId);

        return res.status(200).json(
            new apiResponse(200, chats, "Session chat history fetched successfully.")
        );
    } catch (error) {
        return res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while fetching session chat history.")
        );
    }
}