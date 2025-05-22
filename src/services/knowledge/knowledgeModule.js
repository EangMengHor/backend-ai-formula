import { getRedisData, setRedisData } from "../../db/redis.js";
import { createSessionKnowledgeGraph } from "../../db/services/knowledgeModule/createSessionKnowledgeGraph.js";
import { getSessionIdKnowledgeGraph } from "../../db/services/knowledgeModule/getSessionIdKnowledgeGraph.js";
import { validatorAgent } from "../lang/validatorAgent.js";
import { getKnowledge } from "./getKnowledgeModule.js";

async function createAndStoreKnowledgeGraph(sessionId, userQuery, chatContext) {
  console.log(
    { status: "info", message: "    ..." },
    userQuery,
    "user query",
    chatContext
  );
  const newKnowledgeGraph = await getKnowledge(userQuery, chatContext);
  console.log({
    status: "success",
    message: "New knowledge graph generated",
    data: newKnowledgeGraph,
  });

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
  chatContext
) {
  console.log({ status: "info", message: "Validating knowledge graph..." });
  if (!userQuery) {
    throw new Error("User query is required for validation.");
  }

  try {
    const isValid = await validatorAgent({
      userQuery,
      knowledgeGraph: knowledgeGraph.knowledgeGraphStr || "",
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
      const data = await createAndStoreKnowledgeGraph(
        sessionId,
        userQuery,
        chatContext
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
export async function knowledgeModule(sessionId, userQuery, chatContext) {
  console.log("knowledgeModule invoked with:", {
    sessionId,
    userQuery,
    chatContext,
  });

  try {
    const redisData = await getRedisData(`KnowledgeGraph-${sessionId}`);
    console.log("Redis Data:", redisData);

    if (redisData?.knowledgeGraphStr) {
      console.log("Knowledge graph found in Redis:", redisData);
      return await validateAndCreate(
        sessionId,
        userQuery,
        redisData,
        chatContext
      );
    }

    console.log("Knowledge graph not found in Redis. Checking database...");
    const dbKnowledgeGraph = await getSessionIdKnowledgeGraph(sessionId);
    console.log("Database Knowledge Graph:", dbKnowledgeGraph);

    if (dbKnowledgeGraph?.knowledgeGraphStr) {
      console.log("Knowledge graph found in database:", dbKnowledgeGraph);
      return await validateAndCreate(
        sessionId,
        userQuery,
        dbKnowledgeGraph.knowledgeGraphStr,
        chatContext
      );
    }

    console.log(
      "Knowledge graph not found in Redis or database. Creating a new one..."
    );
    return await createAndStoreKnowledgeGraph(
      sessionId,
      userQuery,
      chatContext
    );
  } catch (error) {
    console.error("Error in knowledgeModule:", error);
    throw new Error(
      `Knowledge module error in knowledgeModule: ${error.message}`
    );
  }
}
