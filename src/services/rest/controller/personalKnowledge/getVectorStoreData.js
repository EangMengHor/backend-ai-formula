import { getPersonalKnowledgeInfo } from "../../../../db/services/personalKnowledge/getPersonalKnowledgeInfo.db.js";
import { getVectorStoreCitation } from "../../../../db/services/personalKnowledge/getVectorStoreCitation.js";
import { getVectorStoreFile } from "../../../../db/services/personalKnowledge/getVectorStoreFiles.js";
import { getVectorStoreJob } from "../../../../db/services/personalKnowledge/getVectorStoreJob.js";
import { apiError } from "../../response/apiError.response.js";
import pLimit from "p-limit";

// Handles all jobIds in parallel with concurrency limit
export async function getVectorStoreScraperData(collectionId) {
    const limit = pLimit(30); // concurrency limit for jobs

    try {
        console.log(`[VectorStoreScraper] Fetching jobs for collection ID: ${collectionId}`);
        const vectorStoreJobs = await getVectorStoreJob(collectionId);

        if (!vectorStoreJobs?.length) {
            console.log(`[VectorStoreScraper] No jobs found.`);
            return [];
        }

        console.log(`[VectorStoreScraper] Found ${vectorStoreJobs.length} jobs. Starting concurrent citation fetch...`);

        const results = await Promise.all(
            vectorStoreJobs.map(job =>
                limit(async () => {
                    console.log(`[VectorStoreScraper] Fetching citations for Job ID: ${job.id}`);
                    const citations = await getVectorStoreCitation(job.id);
                    console.log(`[VectorStoreScraper] Got ${citations.length} citations for Job ID: ${job.id}`);
                    return citations;
                })
            )
        );

        console.log(`[VectorStoreScraper] All jobs processed. Flattening result...`);
        return results.flat();

    } catch (error) {
        console.error("Error in getVectorStoreScraperData:", error);
        throw new Error("Failed to retrieve vector store citation");
    }
}

export async function getVectorStoredata(req, res) {
    try {
        const { collectionId } = req.params;

        if (!collectionId) {
            return res.status(400).json(new apiError(400, "Missing Required Fields"));
        }

        const preProcessedCollectionId = typeof collectionId === "string"
            ? Number(collectionId)
            : collectionId;

        console.log(`[VectorStoreAPI] Starting fetch for collectionId: ${preProcessedCollectionId}`);

        const [vectorStoreInfo, vectorStoreFile, vectorStoreCitations] = await Promise.all([
            getPersonalKnowledgeInfo(preProcessedCollectionId),
            getVectorStoreFile(preProcessedCollectionId),
            getVectorStoreScraperData(preProcessedCollectionId),
        ]);
        const TWO_HOURS = 2 * 60 * 60 * 1000;
        const preProcessedData = [];


        if (vectorStoreFile && vectorStoreFile.length > 0) {
            console.log(`[VectorStoreAPI] Processing ${vectorStoreFile.length} files...`);

            vectorStoreFile.forEach(file => {
                const createdAt = new Date(file.createdat);
                const isOlderThan2Hours = Date.now() - createdAt.getTime() > TWO_HOURS;
                const fileName = file.filepath.split("/").slice(2).join("/");
                let status = "pending";
                if (file.status === true || file.status === "completed") {
                    status = "completed";
                } else if (isOlderThan2Hours) {
                    status = "timeout";
                }

                preProcessedData.push({
                    id: file.id,
                    type: "file",
                    fileName: fileName,
                    createdAt: file.createdat,
                    status,
                });
            });
        }

        if (vectorStoreCitations && vectorStoreCitations.length > 0) {
            console.log(`[VectorStoreAPI] Processing ${vectorStoreCitations.length} citations...`);

            vectorStoreCitations.forEach(citation => {
                const createdAt = new Date(citation.created_at);
                const isOlderThan2Hours = Date.now() - createdAt.getTime() > TWO_HOURS;

                let status = "pending";
                if (citation.isCompleted === true || citation.isCompleted === "completed") {
                    status = "completed";
                } else if (isOlderThan2Hours) {
                    status = "timeout";
                }

                preProcessedData.push({
                    id: citation.id,
                    type: "citation",
                    url: citation.citationUrl,
                    createdAt: citation.created_at,
                    jobId: citation.jobId,
                    date: citation.date,
                    status,
                });
            });
        }


        console.log(`[VectorStoreAPI] Returning ${preProcessedData.length} total knowledge entries.`);

        return res.status(200).json({
            info: vectorStoreInfo,
            knowledge: preProcessedData
        });

    } catch (error) {
        console.error("Error in getVectorStoredata:", error);
        return res.status(500).json(new apiError(500, "Failed to get vector store data"));
    }
}
