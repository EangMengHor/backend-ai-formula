import { getUserJobsDb } from "../../db/services/mppt/getUserJobs.js";
import { getUsersMpptFavoritesDb } from "../../db/services/mppt/getUserMpptFavorites.js";
import { getMpptSessionNamesBySessionIds } from "../../db/services/mppt/getMpptSessionNamesBySessionIds.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getUserJobs(req, res) {
    try {

        const { userId } = req.body;

        if (!userId || typeof userId !== "string") {
            return res.status(400).json(
                new apiError(400, "Invalid input", "userId is required and must be a string")
            );
        }

        const [jobs, favorites] = await Promise.all([
            getUserJobsDb(userId),
            getUsersMpptFavoritesDb(userId),
        ]);

        const uniqueSessionIds = [...new Set((jobs || []).map((j) => j.sessionId))];
        const sessionNamesMap = await getMpptSessionNamesBySessionIds(uniqueSessionIds);

        const favoriteSessionIds = new Set((favorites || []).map((f) => f.sessionId));
        const jobsWithFavorites = (jobs || []).map((job) => ({
            ...job,
            isFavorited: favoriteSessionIds.has(job.sessionId),
            sessionName: sessionNamesMap[job.sessionId] || null,
        }));

        return res.status(200).json(
            new apiResponse(200, jobsWithFavorites, "User MPPT jobs retrieved successfully")
        );
    } catch (error) {
        console.error("[MPPT][getUserJobs] Error:", error.message);
        return res.status(500).json(
            new apiError(500, "Failed to get user MPPT jobs", error.message)
        );
    }
}