import { getChatSessionData } from "../../../../db/services/exploitationStore/getChatSessionData.js";
import { deleteChatThread as dbDeleteChatThread } from "../../../../db/services/sidebar/deleteChatThread.js";
import { dbDeleteChatThreadChats } from "../../../../db/services/sidebar/deleteChatThreadChats.js";
import { dbDeleteSessionKnowledge } from "../../../../db/services/sidebar/deleteSessionKnowledge.js";
import { deleteChatThreadFileNamespace } from "../../../../db/services/sidebar/deleteChatThreadFileNamespace.js";
import { deleteChatThreadFiles } from "../../../../db/services/sidebar/deleteChatThreadFiles.js";
import { apiError } from "../../response/apiError.response.js";
import { deletePineconeDocument } from "../../../pineconeStore.js";
import { apiResponse } from "../../response/apiResponse.response.js";

export async function deleteChatThread(req, res) {
    try {
        const { sessionId } = req.body;

        if (!sessionId || !req.user?.id) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Session ID and User ID are required")
            );
        }

        // Check if the chat thread exists and belongs to the user
        const existingChatThread = await getChatSessionData(sessionId);
        if (!existingChatThread) {
            return res.status(404).json(
                new apiError(404, "Not Found", "Chat thread not found")
            );
        }
        if (existingChatThread.userid !== req.user.id) {
            return res.status(403).json(
                new apiError(403, "Forbidden", "You do not have permission to delete this chat thread")
            );
        }

        // Delete related data
        await dbDeleteChatThreadChats(sessionId);
        await dbDeleteSessionKnowledge(sessionId);

        // Delete file namespaces and remove from Pinecone if needed
        const deletedNamespaces = await deleteChatThreadFileNamespace(sessionId);
        if (Array.isArray(deletedNamespaces)) {
            for (const ns of deletedNamespaces) {
                if (ns.namespace) {
                    await deletePineconeDocument(ns.namespace);
                }
            }
        }

        await deleteChatThreadFiles(sessionId);

        // Delete the chat thread itself
        const deletedChatThread = await dbDeleteChatThread(sessionId);

        if (!deletedChatThread) {
            return res.status(404).json(
                new apiError(404, "Not Found", "Chat thread not found or could not be deleted")
            );
        }

        return res.status(200).json(
            new apiResponse(200, deletedChatThread, "Chat thread and related data deleted successfully")
        );

    } catch (error) {
        console.error("Error deleting chat thread:", error);
        return res.status(500).json(
            new apiError(500, error?.message || "Internal Server Error")
        );
    }
}