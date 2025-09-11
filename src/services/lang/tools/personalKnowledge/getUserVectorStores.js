import { tool } from "@langchain/core/tools";
import { getUserPersonalKnowledgeDb } from "../../../../db/services/personalKnowledge/getUserPersonalKnowledge.db.js";
import { getUserAvailable } from "../toolSchemaDefination.js";
import { currDateInStr } from "../../prompts/arx_system_config.js";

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
                results: data.length > 0 ? data.map(db => `id:${db.id} Name :${db.collectionName} | createdAt:${db.created_at}`) : "user have 0 vector stores!",
                currentDate: `current date is ${currDateInStr()} for reference`
            };
        }
    );

    return tool(
        vectorStoreFn,
        getUserAvailable
    );
}