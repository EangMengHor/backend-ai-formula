import { queryPinecone } from "../../services/pineconeStore.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getVectorStoreData(req, res) {
    try {
        const { frameworkName } = req.body;
        if (!frameworkName) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Framework name is required")
            );
        }
        const vectorData = await queryPinecone(
            frameworkName,
            20
        );
        const vectorChunks = vectorData
            .map(
                (item) => `Topic : ${item.metadata?.category || "No Category"}
                                    Keywords : ${item.metadata?.framework.join("#") || "No Keywords"}
                                    <Data> ${item.pageContent} <DataEnd>
                                    `
            )
            .join("<CHUNK>");
        return res.status(200).json(
            new apiResponse(200, { vectorResults: vectorChunks }, "Vector store data retrieved successfully")

        );
    } catch (error) {
        console.error("Error in getVectorStoreData:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", "Failed to fetch vector store data")
        );
    }

}