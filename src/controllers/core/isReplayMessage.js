import { getRedisData, getRedisStream } from "../../db/connections/redis.js";
import fs from "fs";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
export async function isReplayMessage(req, res) {
    try {
        const { sessionId } = req.body;

        if (!sessionId || !req.user) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Session ID and Authantication are required.")
            );
        }

        const replyMessageKey = `replyMessage:${sessionId}`;
        let data = await getRedisStream({
            key: replyMessageKey,
        });
        let isCompleted = await getRedisData(`replayExpire:${sessionId}`);
        const actualReplay = await getRedisStream({
            key: `replyMessage:${sessionId}`
        })
        console.log("Data from Redis:", data, isCompleted, actualReplay);
        if (!data && data.length === 0 && isCompleted !== null && actualReplay) {
            return res.status(404).json(
                new apiError(404, "Not Found", "No replay message found for the given session ID.")
            );
        }
        const lastReadedIndex = data.length - 1; // Get the last index of the data array


        let preprocessedData = {};
        const preprocessorTemplate = ["nextThought", "finalResponse"];
        // add empty string to preprocessedData
        preprocessorTemplate.map((key) => {
            Object.hasOwnProperty(preprocessedData, key) || (preprocessedData[key] = "");
        })
        data.forEach((chunk) => {
            if (preprocessorTemplate.includes(chunk.event)) {
                if (chunk.event == "nextThought") {
                    preprocessedData.nextThought += chunk.object.nextThought ? chunk.object.nextThought : "";
                }
                else if (chunk.event == "finalResponse") {
                    preprocessedData.finalResponse += chunk.object.content ? chunk.object.content : "";
                }
            }
        })

        // clean up the preprocess data from data
        data = data.filter((chunk) => {
            return !preprocessorTemplate.includes(chunk.event);
        });
        // add preprocessedData to data
        data = [
            ...(
                Object.keys(preprocessedData).map((key) => {
                    return {
                        event: key,
                        object: key == "nextThought" ? { nextThought: preprocessedData[key] } : {
                            content: preprocessedData[key],
                        }
                    }
                }) || []
            ),
            ...data,

        ]

        return res.status(200).json(
            new apiResponse(200, "Replay message found.", {
                data: data,
                lastReadedIndex: lastReadedIndex,
            })
        );
    } catch (error) {
        console.error("Error in isReplayMessage:", error);
        res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while checking replay message.")
        );

    }
}