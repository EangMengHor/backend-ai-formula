import { tool } from "@langchain/core/tools";
import { getUserPersonalKnowledgeDb } from "../../../../db/services/personalKnowledge/getUserPersonalKnowledge.db.js";
import { getUserAvailable } from "../toolSchemaDefination.js";

export function getUserVectorStore(userContextObject) {
    if (!userContextObject || !userContextObject.wrapUserContext) {
        throw new Error("Vector store is not available in the user context.");
    }

    const vectorStoreFn = userContextObject.wrapUserContext(
        async function (ctx, props) {
            const socket = ctx.socket;
            const argsData = props || {};
            const userId = ctx.userId;
            socket.emitLoadingStatus(`Checking Your Existing Knowledge Blocks`);
            const data = await getUserPersonalKnowledgeDb(userId);
            console.log("User personal knowledge data:", data);

            return {
                vectorResults: "found!",
            };
        }
    );

    return tool(
        vectorStoreFn,
        getUserAvailable
    );
}