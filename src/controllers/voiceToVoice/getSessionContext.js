import axios from "axios";
import { trimMessages } from "../../utils/chatHistoryTokenLimiter.js";
import { getChatData } from "../../db/services/getChatData.js";
import { getFileOfChat } from "../../db/services/getFilesOfChat.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import envVariables from "../../config/envConfig.js";

async function getFileNames(sessionId) {
    const fileData = await axios.post(`${envVariables.N8N_SERVER_URL}/get-uploaded-document`, {
        sessionId: sessionId
    })

    if (fileData.status !== 200) {
        throw new Error("Failed to fetch file data");
    }
    return fileData.data; // Return only the data property
}

export async function getSessionContext(req, res) {
    try {
        const { sessionId } = req.body;

        if (!sessionId) {
            return res.status(400).json(
                new apiError(
                    400,
                    "Bad Request",
                    "Session ID is required"
                )
            );
        }

        // Run both requests in parallel
        const [dataResult, fileDataResult, fileNamesResult] = await Promise.allSettled([
            getChatData(sessionId),
            getFileOfChat(sessionId),
            getFileNames(sessionId) // Fetch file names
        ]);

        // Handle errors for each promise
        if (dataResult.status !== "fulfilled") {
            console.error("Error fetching chat data:", dataResult.reason);
            return res.status(500).json(
                new apiError(
                    500,
                    "Internal Server Error",
                    "Failed to fetch chat data"
                )
            );
        }

        if (fileDataResult.status !== "fulfilled") {
            console.error("Error fetching file data:", fileDataResult.reason);
            // Continue, but set file data as unavailable
        }

        const data = dataResult.value;
        const fileDataOfUser = fileDataResult.status === "fulfilled" ? fileDataResult.value : null;

        // get all the chat history data.
        console.log("Chat data retrieved:", data);
        const chatHistory = Array.isArray(data)
            ? data.map((item) => ({
                type: item?.message?.type || "",
                message: item?.message?.content || "",
            }))
            : [];
        const shrinkedChatHistory = await trimMessages(chatHistory, 5000);
        console.log("Chat history:", shrinkedChatHistory, "asdasdas");

        let isFileData = false;
        let fileDataNamespace = "";

        if (fileDataOfUser) {
            isFileData = true;
            fileDataNamespace = fileDataOfUser.namespace || "";
            console.log("file data namespace", fileDataNamespace);
        }
        console.log({
            chatContext: shrinkedChatHistory,
            isFileData,
            fileDataNamespace,
        }, "dfgdfg");
        const fileNames = fileNamesResult.status === "fulfilled" ? fileNamesResult.value : null;

        return res.status(200).json(
            new apiResponse(200, {
                chatContext: shrinkedChatHistory,
                isFileData,
                fileDataNamespace,
                fileNames: fileNames ? fileNames?.[0]?.fileName : null, // Return only the first file names array
                knowledgeGraph: "-- already given --",
            }, "Session context retrieved successfully")
        );

    } catch (error) {
        console.error("Error in getSessionContext:", error);
        res.status(500).json(
            new apiError(
                500,
                "Internal Server Error",
                error?.message || "Unknown error"
            )
        );
    }
}