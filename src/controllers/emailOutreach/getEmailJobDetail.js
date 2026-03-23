import { getEmailJobDetails } from "../../db/services/emailOutreach/getEmailJobDetails.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getEmailJobDetailsController(req, res) {
    try {
        const { jobId } = req.params;
        if (!jobId) {
            return res.status(400).json(
                new apiError(400, "Missing required field: jobId")
            );
        }
        const data = await getEmailJobDetails(jobId);
        if (!data) {
            return res.status(404).json(
                new apiError(404, "No email job found for the given jobId")
            );
        }

        // Compute stats based on mode
        const { jobDetails } = data;
        const mode = jobDetails.mode || 'firecrawl';
        const isPodcastMode = mode === 'podcast';

        let itemsCount, goal, allAuthors, totalAuthors, uniqueAuthors, authorsWithOutreach, averageAuthorsPerItem, itemsWithAuthors, itemDates, oldestItem, newestItem;

        if (isPodcastMode) {
            // Handle podcast mode
            const { podcasts } = data;
            itemsCount = podcasts.length;
            goal = jobDetails.numberOfArticles; // Same goal field for both modes

            // For podcasts, each podcast record has outreach data directly
            allAuthors = podcasts; // Podcasts are treated as "authors" for stats
            totalAuthors = allAuthors.length;
            uniqueAuthors = new Set(allAuthors.map(p => p.email || p.publisher)).size; // Use email or publisher as unique identifier
            authorsWithOutreach = allAuthors.filter(p => p.isOutreached).length;
            averageAuthorsPerItem = itemsCount > 0 ? totalAuthors / itemsCount : 0; // Always 1:1 for podcasts

            // For podcasts, all items have outreach data
            itemsWithAuthors = itemsCount;

            // Date stats from podcast publishDate
            itemDates = podcasts.map(p => new Date(p.publishDate)).filter(d => !isNaN(d));
            oldestItem = itemDates.length > 0 ? new Date(Math.min(...itemDates)) : null;
            newestItem = itemDates.length > 0 ? new Date(Math.max(...itemDates)) : null;
        } else {
            // Handle firecrawl mode (existing logic)
            const { articles } = data;
            itemsCount = articles.length;
            goal = jobDetails.numberOfArticles;

            // Author stats
            allAuthors = articles.flatMap(article => article.authors || []);
            totalAuthors = allAuthors.length;
            uniqueAuthors = new Set(allAuthors.map(a => a.authorEmail || a.authorName)).size;
            authorsWithOutreach = allAuthors.filter(a => a.isOutreached).length;
            averageAuthorsPerItem = itemsCount > 0 ? totalAuthors / itemsCount : 0;

            // Article stats
            itemsWithAuthors = articles.filter(a => (a.authors || []).length > 0).length;

            // Date stats
            itemDates = articles.map(a => new Date(a.articleCreationDate)).filter(d => !isNaN(d));
            oldestItem = itemDates.length > 0 ? new Date(Math.min(...itemDates)) : null;
            newestItem = itemDates.length > 0 ? new Date(Math.max(...itemDates)) : null;
        }

        const completionPercentage = (jobDetails.isCompleted || jobDetails.isError) ? 100 :
            (uniqueAuthors >= goal && authorsWithOutreach === uniqueAuthors) ? 100 :
                (() => {
                    const phase1Progress = Math.min(33.33, (itemsCount / goal) * 33.33); // Item finding
                    const phase2Progress = uniqueAuthors >= goal ? 33.33 : (uniqueAuthors / goal) * 33.33; // Author enrichment/identification
                    const phase3Progress = uniqueAuthors > 0 ? (authorsWithOutreach / uniqueAuthors) * 33.33 : 0; // Author outreach
                    return Math.min(100, phase1Progress + phase2Progress + phase3Progress);
                })();

        // Workflow phase
        let workflowPhase = "";
        if (jobDetails.isError) {
            workflowPhase = "Error";
        } else if (jobDetails.isCompleted || (uniqueAuthors >= goal && authorsWithOutreach === uniqueAuthors)) {
            workflowPhase = "Completed";
        } else if (authorsWithOutreach > 0) {
            workflowPhase = "Sending Outreach . . .";
        } else if (uniqueAuthors >= goal) {
            workflowPhase = "Author Enrichment . . .    ";
        } else if (itemsCount >= goal) {
            workflowPhase = isPodcastMode ? "Podcast Identification . . ." : "Author Identification . . .";
        } else if (itemsCount > 0) {
            workflowPhase = isPodcastMode ? "Podcast Finding . . ." : "Article Finding . . .";
        } else {
            workflowPhase = "Initializing . . . .";
        }

        const stats = {
            completionPercentage: Math.round(completionPercentage * 100) / 100, // Round to 2 decimals
            totalArticles: itemsCount,
            goalArticles: goal,
            totalAuthors,
            uniqueAuthors,
            authorsWithOutreach,
            averageAuthorsPerArticle: Math.round(averageAuthorsPerItem * 100) / 100,
            articlesWithAuthors: itemsWithAuthors,
            workflowPhase,
            oldestArticle: oldestItem,
            newestArticle: newestItem
        };

        return res.status(200).json(
            new apiResponse(200, { ...data, stats }, "Email job details fetched successfully")
        );
    } catch (error) {
        return res.status(500).json(
            new apiError(500, "Internal server error " + error.message)
        );
    }
}