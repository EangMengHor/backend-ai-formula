import { getRedisData, setRedisData } from "../../db/connections/redis.js";
import { createSessionKnowledgeGraph } from "../../db/services/knowledgeModule/createSessionKnowledgeGraph.js";
import { getSessionIdKnowledgeGraph } from "../../db/services/knowledgeModule/getSessionIdKnowledgeGraph.js";
import { validatorAgent } from "../lang/validatorAgent.js";
import { getKnowledge } from "./getKnowledgeModule.js";

async function createAndStoreKnowledgeGraph(
    sessionId,
    userQuery,
    chatContext,
    socket
) {
    if (socket && typeof socket.emitLoadingStatus === "function") {
        socket.emitLoadingStatus("Generating new ARX  knowledge");
    }

    const newKnowledgeGraph = await getKnowledge(userQuery, chatContext);
    console.log({
        status: "success",
        message: "New knowledge graph generated",
        data: newKnowledgeGraph,
    });

    if (socket && typeof socket.emitLoadingStatus === "function") {
        socket.emitLoadingStatus("Storing ARX knowledge ");
    }

    await setRedisData({
        key: `KnowledgeGraph-${sessionId}`,
        value: newKnowledgeGraph,
        expiryInSeconds: 3600 * 24, // 1 day
    });
    console.log({
        status: "success",
        message: "Knowledge graph stored in Redis.",
    });

    await createSessionKnowledgeGraph(sessionId, newKnowledgeGraph);
    console.log({
        status: "success",
        message: "Knowledge graph stored in the database.",
    });

    return newKnowledgeGraph;
}

async function validateAndCreate(
    sessionId,
    userQuery,
    knowledgeGraph,
    chatContext,
    socket
) {
    console.log({ status: "info", message: "Validating knowledge graph..." });
    if (!userQuery) {
        throw new Error("User query is required for validation.");
    }

    if (socket && typeof socket.emitLoadingStatus === "function") {
        socket.emitLoadingStatus("Validating Existing ARX knowledge ");
    }

    try {
        const isValid = await validatorAgent({
            userQuery,
            knowledgeGraph: knowledgeGraph.knowledgeGraphStr || knowledgeGraph || "",
            chatContext: chatContext || "",
        });
        console.log({
            status: "success",
            message: "Validator Agent Output",
            data: isValid,
        });

        if (isValid) {
            console.log({
                status: "success",
                message: "Knowledge graph is valid.",
                data: knowledgeGraph,
            });

            return knowledgeGraph || null;
        } else {
            if (socket && typeof socket.emitLoadingStatus === "function") {
                socket.emitLoadingStatus("Creating Fresh ARX Knowledge For Your Query");
            }

            const data = await createAndStoreKnowledgeGraph(
                sessionId,
                userQuery,
                chatContext,
                socket
            );
            console.log({
                status: "info",
                message: "Knowledge graph is invalid. Creating a new one...",
                data,
            });
            return data;
        }
    } catch (error) {
        console.error({
            status: "error",
            message: "Error during validation",
            error,
        });
        throw new Error(
            `Knowledge module error in validateAndCreate: ${error.message}`
        );
    }
}

// Main --------------------------------------------------------
export async function knowledgeModule(
    sessionId,
    userQuery,
    chatContext,
    socket
) {
    console.log("knowledgeModule invoked with:", {
        sessionId,
        userQuery,
        chatContext,
        socket,
    });

    try {
        let redisData = null;
        redisData = await getRedisData(`KnowledgeGraph-${sessionId}`);
        console.log("Redis Data:", redisData);

        if (redisData?.knowledgeGraphStr) {
            console.log("Knowledge graph found in Redis:", redisData);
            if (socket && typeof socket.emitLoadingStatus === "function") {
                socket.emitLoadingStatus("Validating Existing ARX knowledge");
            }
            return await validateAndCreate(
                sessionId,
                userQuery,
                redisData,
                chatContext,
                socket
            );
        }

        console.log("Knowledge graph not found in Redis. Checking database...");
        if (socket && typeof socket.emitLoadingStatus === "function") {
            console.log("Emitting loading status to socket...");
            socket.emitLoadingStatus("Finding ARX Knowledge");
        }

        const dbKnowledgeGraph = await getSessionIdKnowledgeGraph(sessionId);
        console.log("Database Knowledge Graph:", dbKnowledgeGraph);

        if (dbKnowledgeGraph?.knowledgeGraphStr) {
            console.log("Knowledge graph found in database:", dbKnowledgeGraph);
            if (socket && typeof socket.emitLoadingStatus === "function") {
                console.log("Emitting loading status to socket for validation...");
                socket.emitLoadingStatus("Validating And Refining ARX Knowledge");
            }

            return await validateAndCreate(
                sessionId,
                userQuery,
                dbKnowledgeGraph,
                chatContext,
                socket
            );
        }

        console.log(
            "Knowledge graph not found in Redis or database. Creating a new one..."
        );
        if (socket && typeof socket.emitLoadingStatus === "function") {
            socket.emitLoadingStatus("Creating new ARX Knowledge");
        }

        return await createAndStoreKnowledgeGraph(
            sessionId,
            userQuery,
            chatContext,
            socket
        );
    } catch (error) {
        console.error("Error in knowledgeModule:", error);
        throw new Error(
            `Knowledge module error in knowledgeModule: ${error.message}`
        );
    }
}
