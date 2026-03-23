import { tool } from "@langchain/core/tools";
import { queryPinecone } from "../../../pineconeStore.js";
import { textAda002 } from "../../../../config/constants.js";
import { personalKnowledgeToolSchemaDefination } from "../toolSchemaDefination.js";

export function userPersonalKnowledgeTool(userContext) {
    if (!userContext || !userContext.userId) {
        throw new Error("User context is required with a valid userId.");
    }

    const userPersonalKnowledgeToolFn = userContext.wrapUserContext(
        async function (ctx, prop) {
            try {
                ctx.socket.emitLoadingStatus("Reading Knowledge Block");
                const collectionIds = ctx.collectionIds;


                if (!collectionIds || !Array.isArray(collectionIds) || collectionIds.length === 0) {
                    return {
                        res: "No personal knowledge collections found for the user.",
                        data: []
                    }
                }

                const data = collectionIds.map((collectionId) => {
                    return queryPinecone(prop.knowledgeQuery, 200, {
                        indexName: "ai-formula-session-001",
                        namespace: `${collectionId}VDB`,
                        embeddingModel: textAda002
                    })
                });

                const results = await Promise.all(data);
                const flattedResults = results.flat();
                const knowledgeBlockName = new Set();
                const allUniqueFileNamesSet = new Set();
                flattedResults.forEach(item => {
                    if (item.metadata && item.metadata.fileName) {
                        allUniqueFileNamesSet.add(item.metadata.fileName);
                    }
                });

                const allUniqueFileName = Array.from(allUniqueFileNamesSet);

                const finalData = flattedResults.map((item) => {
                    knowledgeBlockName.add(item.metadata.collectionName || "");
                    console.log(item.metadata, "is the collection name");
                    return `<chunk:${item.metadata.collectionName || ""}> (fileName:${item?.metadata?.fileName ? item.metadata.fileName : ""}) ${item.pageContent} </chunk>`;
                }).join("<chunkEnd>");

                console.log("Results from user personal knowledge tool:", finalData + "filenames: map them with index " + allUniqueFileName.map((item, index) => {
                    return `\n[${index}]: ${item}`
                }).join("--"));
                return {
                    res: "Personal knowledge data retrieved successfully.",
                    data: finalData,
                    fileNames: allUniqueFileName.map((item, index) => {
                        return {
                            index: index,
                            fileName: item
                        }
                    }),
                    knowledgeBlockName: Array.from(knowledgeBlockName).join(", ")
                }
            } catch (error) {
                console.error("Error in userPersonalKnowledgeTool:", error);
                return {
                    res: "Internal Server Error",
                    error: error.message || "An unexpected error occurred."
                }
            }
        }
    )

    return tool(
        userPersonalKnowledgeToolFn,
        personalKnowledgeToolSchemaDefination
    )
}