import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { emailJobTable } from "../../db/services/emailOutreach/createNewEmailJob.js";
import { searchPodcastsWithFreshness } from "../../services/email-outreach/listenNote.js";

export async function startPodcastSearch(req, res) {
    try {
        const { query, numberOfArticles, freshness, userId } = req.body;

        // Validate required fields
        if (!query || !numberOfArticles || !freshness || !userId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "query, numberOfArticles, freshness, and userId are required")
            );
        }

        // Validate freshness value
        const validFreshness = ["hour", "day", "week", "month"];
        if (!validFreshness.includes(freshness)) {
            return res.status(400).json(
                new apiError(400, "Bad Request", `freshness must be one of: ${validFreshness.join(", ")}`)
            );
        }

        // Validate numberOfArticles
        const validNumbers = [10, 30, 50, 70, 100];
        if (!validNumbers.includes(parseInt(numberOfArticles))) {
            return res.status(400).json(
                new apiError(400, "Bad Request", `numberOfArticles must be one of: ${validNumbers.join(", ")}`)
            );
        }

        // Create job in database with mode="podcast"
        const job = await emailJobTable({
            userId,
            userPrompt: query,
            numberOfArticles: parseInt(numberOfArticles),
            mode: "podcast",
            pitchDeskPrompt: null,
            isCompleted: false,
            isError: false,
            options: {
                isCreateNew: true,
                isUpdate: false
            }
        });

        if (!job || !job.id) {
            return res.status(500).json(
                new apiError(500, "Internal Server Error", "Failed to create podcast search job")
            );
        }

        // Start async podcast search (don't await, let it run in background)
        searchPodcastsWithFreshness({
            query,
            freshness,
            limit: parseInt(numberOfArticles),
            jobId: job.id
        })
        .then(async () => {
            // Update job status to completed - MUST preserve mode="podcast"
            await emailJobTable({
                id: job.id,
                mode: "podcast", // CRITICAL: Must preserve mode when updating
                isCompleted: true,
                isError: false,
                options: {
                    isUpdate: true,
                    isCreateNew: false
                }
            });
            console.log(`Podcast search job ${job.id} completed successfully`);
        })
        .catch(async (error) => {
            // Update job status to error - MUST preserve mode="podcast"
            console.error(`Podcast search job ${job.id} failed:`, error);
            await emailJobTable({
                id: job.id,
                mode: "podcast", // CRITICAL: Must preserve mode when updating
                isCompleted: false,
                isError: true,
                options: {
                    isUpdate: true,
                    isCreateNew: false
                }
            });
        });

        // Return immediately with jobId
        return res.status(200).json(
            new apiResponse(200, { jobId: job.id }, "Podcast search started successfully")
        );

    } catch (error) {
        console.error("Error in startPodcastSearch:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        );
    }
}
