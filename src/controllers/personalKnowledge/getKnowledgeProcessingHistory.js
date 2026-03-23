import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { 
    getUserVectorStoreScraperJobs, 
    getVectorStoreScraperAnalytics 
} from "../../db/services/personalKnowledge/vectorStoreScraperJob.db.js";
import { getCitationStatsForJob } from "../../db/services/personalKnowledge/vectorStoreScraperCitations.db.js";

/**
 * Get user's knowledge processing history
 */
export async function getUserKnowledgeProcessingHistory(req, res) {
    try {
        const { userId } = req.params;
        const { limit = 20, page = 1 } = req.query;

        if (!userId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "userId is required")
            );
        }

        const result = await getUserVectorStoreScraperJobs(userId, parseInt(limit));

        if (!result.success) {
            return res.status(500).json(
                new apiError(500, "Internal Server Error", result.error)
            );
        }

        // Enhance data with citation stats
        const enhancedJobs = await Promise.all(
            result.data.map(async (job) => {
                const citationStats = await getCitationStatsForJob(job.id);
                return {
                    ...job,
                    citationStats: citationStats.success ? citationStats.data : null
                };
            })
        );

        return res.status(200).json(
            new apiResponse(
                200,
                {
                    jobs: enhancedJobs,
                    total: enhancedJobs.length,
                    page: parseInt(page),
                    limit: parseInt(limit)
                },
                "Successfully retrieved knowledge processing history"
            )
        );

    } catch (error) {
        console.error("Error getting knowledge processing history:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        );
    }
}

/**
 * Get knowledge processing analytics
 */
export async function getKnowledgeProcessingAnalytics(req, res) {
    try {
        const { userId } = req.params;
        const { days = 30 } = req.query;

        if (!userId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "userId is required")
            );
        }

        const result = await getVectorStoreScraperAnalytics(userId, parseInt(days));

        if (!result.success) {
            return res.status(500).json(
                new apiError(500, "Internal Server Error", result.error)
            );
        }

        return res.status(200).json(
            new apiResponse(
                200,
                {
                    analytics: result.data,
                    timeframe: `${days} days`,
                    userId
                },
                "Successfully retrieved knowledge processing analytics"
            )
        );

    } catch (error) {
        console.error("Error getting knowledge processing analytics:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        );
    }
}

/**
 * Get global analytics (admin only)
 */
export async function getGlobalKnowledgeProcessingAnalytics(req, res) {
    try {
        const { days = 30 } = req.query;

        // Get global analytics (no userId filter)
        const result = await getVectorStoreScraperAnalytics(null, parseInt(days));

        if (!result.success) {
            return res.status(500).json(
                new apiError(500, "Internal Server Error", result.error)
            );
        }

        return res.status(200).json(
            new apiResponse(
                200,
                {
                    analytics: result.data,
                    timeframe: `${days} days`,
                    scope: "global"
                },
                "Successfully retrieved global knowledge processing analytics"
            )
        );

    } catch (error) {
        console.error("Error getting global knowledge processing analytics:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        );
    }
}

/**
 * Get detailed job information by ID
 */
export async function getKnowledgeProcessingJobDetails(req, res) {
    try {
        const { jobId } = req.params;

        if (!jobId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "jobId is required")
            );
        }

        const jobResult = await getVectorStoreScraperJobById(parseInt(jobId));

        if (!jobResult.success) {
            return res.status(404).json(
                new apiError(404, "Not Found", "Job not found")
            );
        }

        // Get citation stats
        const citationStats = await getCitationStatsForJob(parseInt(jobId));

        const jobDetails = {
            ...jobResult.data,
            citationStats: citationStats.success ? citationStats.data : null
        };

        return res.status(200).json(
            new apiResponse(
                200,
                jobDetails,
                "Successfully retrieved job details"
            )
        );

    } catch (error) {
        console.error("Error getting job details:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        );
    }
} 