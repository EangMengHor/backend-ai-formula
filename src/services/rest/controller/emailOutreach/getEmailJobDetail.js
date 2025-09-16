import { getEmailJobDetails } from "../../../../db/services/emailOutreach/getEmailJobDetails.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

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

        // Compute stats
        const { jobDetails, articles } = data;
        const articlesCount = articles.length;
        const goal = jobDetails.numberOfArticles;

        // Author stats
        const allAuthors = articles.flatMap(article => article.authors || []);
        const totalAuthors = allAuthors.length;
        const uniqueAuthors = new Set(allAuthors.map(a => a.authorEmail || a.authorName)).size;
        const authorsWithOutreach = allAuthors.filter(a => a.isOutreached).length;
        const averageAuthorsPerArticle = articlesCount > 0 ? totalAuthors / articlesCount : 0;

        const completionPercentage = (jobDetails.isCompleted || jobDetails.isError) ? 100 :
            (uniqueAuthors >= goal && authorsWithOutreach === uniqueAuthors) ? 100 :
                (() => {
                    const phase1Progress = Math.min(33.33, (articlesCount / goal) * 33.33); // Article finding
                    const phase2Progress = uniqueAuthors >= goal ? 33.33 : (uniqueAuthors / goal) * 33.33; // Author enrichment/identification
                    const phase3Progress = uniqueAuthors > 0 ? (authorsWithOutreach / uniqueAuthors) * 33.33 : 0; // Author outreach
                    return Math.min(100, phase1Progress + phase2Progress + phase3Progress);
                })();

        // Article stats
        const articlesWithAuthors = articles.filter(a => (a.authors || []).length > 0).length;

        // Date stats
        const articleDates = articles.map(a => new Date(a.articleCreationDate)).filter(d => !isNaN(d));
        const oldestArticle = articleDates.length > 0 ? new Date(Math.min(...articleDates)) : null;
        const newestArticle = articleDates.length > 0 ? new Date(Math.max(...articleDates)) : null;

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
        } else if (articlesCount >= goal) {
            workflowPhase = "Author Identification . . .";
        } else if (articlesCount > 0) {
            workflowPhase = "Article Finding . . .";
        } else {
            workflowPhase = "Initializing . . . .";
        }

        const stats = {
            completionPercentage: Math.round(completionPercentage * 100) / 100, // Round to 2 decimals
            totalArticles: articlesCount,
            goalArticles: goal,
            totalAuthors,
            uniqueAuthors,
            authorsWithOutreach,
            averageAuthorsPerArticle: Math.round(averageAuthorsPerArticle * 100) / 100,
            articlesWithAuthors,
            workflowPhase,
            oldestArticle,
            newestArticle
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