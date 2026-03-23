import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { getUserEmailJobs } from "../../db/services/emailOutreach/getUserEmailJobs.js";

export async function getUserPodcastJobsController(req, res) {
    try {
        const { userId } = req.params;

        // Validate userId
        if (!userId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "userId is required")
            );
        }

        // Fetch all user jobs
        const allJobs = await getUserEmailJobs(userId);
        console.log(`[getUserPodcastJobs] Total jobs for user ${userId}:`, allJobs.length);
        console.log(`[getUserPodcastJobs] Job modes:`, allJobs.map(j => ({ id: j.id, mode: j.mode })));

        // Filter to only podcast jobs
        const podcastJobs = allJobs.filter(job => job.mode === "podcast");
        console.log(`[getUserPodcastJobs] Podcast jobs found:`, podcastJobs.length);

        return res.status(200).json(
            new apiResponse(200, podcastJobs, "Podcast jobs fetched successfully")
        );

    } catch (error) {
        console.error("Error in getUserPodcastJobsController:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        );
    }
}
