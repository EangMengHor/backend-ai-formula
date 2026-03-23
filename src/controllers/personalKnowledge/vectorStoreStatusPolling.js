import { getVectorStoreById } from "../../db/services/personalKnowledge/getVectorStoreById.db.js";
import { getVectorStoreCitation } from "../../db/services/personalKnowledge/getVectorStoreCitation.js";
import { pollVectorStoreScrapperStatus } from "../../db/services/personalKnowledge/pollVectorStoreScrapperStatus.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function vectorStoreStatusPolling(req, res) {
    try {
        const { jobId } = req.params;

        if (!jobId) {
            return res.status(400).json(new apiError(400, "Missing Required Fields"));
        }


        const status = await pollVectorStoreScrapperStatus(jobId);

        const citatation = await getVectorStoreCitation(jobId);
        const data = await getVectorStoreById(jobId)
        console.log(`[VectorStoreStatusPolling] Job ID: ${jobId}, Status: ${status?.loading}, Citations Count: ${citatation}`);

        return res.status(200).json(
            new apiResponse(200, {
                status: status?.loading,
                citations: citatation || [],
                vectorStore: data || {},
                jobId: jobId
            })
        )

    } catch (error) {

        console.error("Error in vectorStoreStatusPolling:", error);
        res.status(500).json(
            new apiError(500, "Internal Server Error")
        );

    }
}