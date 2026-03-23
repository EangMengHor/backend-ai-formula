import { getEmailJobDetails } from "../../db/services/emailOutreach/getEmailJobDetails.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getJobEngagementData(req, res) {
    try {

        const { jobId } = req.params;

        if (!jobId) {
            return res.status(400).json(
                new apiError(400, "Job ID is required")
            )
        }

        const jobData = await getEmailJobDetails(jobId);

        if (!jobData) {
            return res.status(404).json(
                new apiError(404, "Job data not found")
            )
        }
        console.log("Job Data:", jobData);

        const jobCreationDate = new Date(jobData.jobDetails.created_at);
        const currentDate = new Date();
        const timeDiff = currentDate - jobCreationDate;
        const daysSinceCreation = Math.floor(timeDiff / (1000 * 60 * 60 * 24));

        // if (daysSinceCreation <= 1) {
        //     return res.status(200).json(
        //         new apiResponse(200, { isEngagementAvailable: false, message: "Engagement data will be available after 24 hours of job creation." })
        //     )
        // }

        const mode = jobData.jobDetails.mode || 'firecrawl';
        const isPodcastMode = mode === 'podcast';

        let totalReplies, totalLeadSend, engagementRateInPercent, allReply;

        if (isPodcastMode) {
            // Handle podcast mode - outreach data is directly on podcast records
            const podcasts = jobData.podcasts || [];

            totalReplies = podcasts.reduce((sum, podcast) => {
                return sum + (podcast?.replyOutboundId ? 1 : 0)
            }, 0);

            totalLeadSend = podcasts.reduce((sum, podcast) => {
                return sum + (podcast?.isOutreached ? 1 : 0)
            }, 0);

            engagementRateInPercent = totalLeadSend > 0 ? (totalReplies / totalLeadSend) * 100 : 0;

            allReply = podcasts.filter(podcast => podcast?.replyOutboundId).map(podcast => ({
                reply: podcast?.replyContent,
                name: podcast?.publisher,
                email: podcast?.email,
                authorId: podcast?.id
            })) || []

        } else {
            // Handle firecrawl mode (existing logic)
            const articles = jobData.articles || [];

            totalReplies = articles.reduce((sum, article) => {
                return sum + (article?.authors?.reduce((replies, author) => {
                    return replies + (author?.replyOutboundIds ? 1 : 0)
                }, 0) || 0)
            }, 0);

            totalLeadSend = articles.reduce((sum, article) => {
                return sum + (article?.authors?.reduce((replies, author) => {
                    return replies + (author?.isOutreached ? 1 : 0)
                }, 0) || 0)
            }, 0);

            engagementRateInPercent = totalLeadSend > 0 ? (totalReplies / totalLeadSend) * 100 : 0;

            allReply = articles.flatMap((article) => {
                console.log("Processing article:", article?.authors);
                return article?.authors?.filter(author => author?.replyOutboundIds)?.map(author => ({ reply: author?.replyContent, name: author?.authorEmail, email: author?.authorEmail, authorId: author?.id })) || []
            }, [])
        }

        return res.status(200).json(
            new apiResponse(200, { isEngagementAvailable: true, totalReplies, totalLeadSend, daysSinceCreation, engagementRateInPercent, allReply })
        )

    } catch (error) {

        return res.status(500).json(
            new apiError(500, "Internal Server Error", error)
        )

    }
}