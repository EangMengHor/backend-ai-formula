import { emailJobTable } from "../../db/services/emailOutreach/createNewEmailJob.js";
import { emailOutreachModule } from "../../services/email-outreach/index.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function startEmailOutReachModule(req, res) {
    try {
        // start the email outreach module
        const {
            query,
            numberOfArticles,
            freshness,
            senderName,
            pitchDeskPrompt,
            userId,
            mode
        } = req.body;

        if (!query || !numberOfArticles || !freshness || !senderName || !pitchDeskPrompt || !userId) {
            return res.status(400).json(
                new apiError(400, "Missing required fields: query, numberOfArticles, freshness, senderName, pitchDeskPrompt, userId")
            );
        }

        const validModes = ["firecrawl", "podcast"];

        if (mode && !validModes.includes(mode)) {
            return res.status(400).json(
                new apiError(400, `Invalid mode. Supported modes are: ${validModes.join(", ")}`)
            );
        }

        // store new job
        const jobData = await emailJobTable({
            expandedQuery: [],
            userPrompt: query,
            numberOfArticles,
            userId,
            pitchDeskPrompt,
            options: { isCreateNew: true, isUpdate: false },
            mode: mode == "firecrawl" ? "firecrawl" : "podcast"
        });

        if (!jobData || !jobData.id) {
            return res.status(500).json(
                new apiError(500, "Failed to create email outreach job")
            );
        }

        const jobId = jobData.id;

        // fire and forget the email outreach module
        console.log("Starting email outreach module for jobId:", jobId);
        emailOutreachModule({
            query,
            numberOfArticles,
            freshness,
            senderName,
            pitchDeskPrompt,
            jobId,
            userId,
            isPodcastApi: mode === "podcast"
        })
        return res.status(200).json(
            new apiResponse(200, { jobId }, "Email outreach module started",)
        );

    } catch (error) {
        console.error("Error starting email outreach module:", error);
        res.status(500).json(
            new apiError(500, "Internal server error " + error.message)
        );
    }
}