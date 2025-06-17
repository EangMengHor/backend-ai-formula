import { tool } from "@langchain/core/tools";
import { queryPinecone } from "../../pineconeStore.js";
import { vectorStoreToolSchemaDefination } from "./toolSchemaDefination.js";

export default function vectorStoreDataTool(userContextObject) {
    if (!userContextObject || !userContextObject.wrapUserContext) {
        throw new Error("Vector store is not available in the user context.");
    }

    const vectorStoreFn = userContextObject.wrapUserContext(

        async function (ctx, props) {
            const socket = ctx.socket;
            const argsData = props || {};

            socket.emitKnowledge();
            socket.emitLoadingStatus(`Gathering More ARX Knowledge ${argsData?.name}`);

            const vectorData = await queryPinecone(
                argsData.name || " ",
                argsData.numOfDocument.length > 30 ? 30 : argsData.numOfDocument || 5,
            );

            const vectorChunks = vectorData
                .map(
                    (item) => `Topic : ${item.metadata?.category || "No Category"}
                            Keywords : ${item.metadata?.framework.join("#") || "No Keywords"}
                            <Data> ${item.pageContent} <DataEnd>
                            `
                )
                .join("<CHUNK>");

            return {
                vectorResults: vectorChunks,
            };
        }

    )

    return tool(
        vectorStoreFn,
        vectorStoreToolSchemaDefination
    )
}