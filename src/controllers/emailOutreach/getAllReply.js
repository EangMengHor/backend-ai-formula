import pLimit from "p-limit";
import { getUserEmailJobs } from "../../db/services/emailOutreach/getUserEmailJobs.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { getEmailJobDetails } from "../../db/services/emailOutreach/getEmailJobDetails.js";
const limit = pLimit(1000)
export async function getAllReply(req, res) {

    try {

        const { userId } = req.params;
        console.log("User ID:", userId);
        if (!userId) {
            return res.status(400).json(
                new apiError(400, "User ID is required")
            )
        }

        // get all jobs of user
        const userJobs = await getUserEmailJobs(userId);
        if (!userJobs || userJobs.length === 0) {
            return res.status(404).json(
                new apiError(404, "No jobs found for the user")
            )
        }
        const allJobs = userJobs.map(job => job.id);

        // get job data
        const jobDetailsPromises = allJobs.map(jobId => limit(() => getEmailJobDetails(jobId, true)));

        const allJobDetails = await Promise.all(jobDetailsPromises);

        console.log("All Job Details fetched", allJobDetails);
        const allReply = allJobDetails.flatMap((job) => {
            const mode = job.jobDetails.mode || 'firecrawl';
            const isPodcastMode = mode === 'podcast';

            if (isPodcastMode) {
                // Handle podcast mode - outreach data is directly on podcast records
                return job.podcasts?.filter(podcast => podcast?.replyOutboundId)?.map(podcast => ({
                    reply: podcast?.replyContent,
                    email: podcast?.email,
                    name: podcast?.publisher,
                    authorId: podcast?.id,
                    repliedAt: podcast?.repliedAt,
                    jobData: job.jobDetails,
                    articleData: (() => {
                        // Return podcast data without reply fields for articleData
                        const { replyOutboundId, replyContent, repliedAt, ...podcastData } = podcast;
                        return podcastData;
                    })()
                })) || []
            } else {
                // Handle firecrawl mode (existing logic)
                return job.articles.flatMap((article) => {
                    delete article?.contentSnippet
                    return article?.authors?.filter(author => author?.replyOutboundIds)?.map(author => ({
                        reply: author?.replyContent, email: author?.authorEmail, name: author?.authorName, authorId: author?.id, repliedAt: author?.repliedAt, jobData: job.jobDetails, articleData: (
                            () => {
                                delete article?.authors
                                return article
                            }
                        )()
                    })) || []
                })
            }
        })
        // structure [{t:timestamptz,replyCount:int}]
        const engagementGraph = Object.values(
            allReply
                .filter(r => r.repliedAt) // only include replies that have a timestamp
                .map(r => {
                    const dateKey = new Date(r.repliedAt).toISOString().split("T")[0]
                    return { repliedAt: dateKey, replyCount: 1 }
                })
                .reduce((acc, { repliedAt, replyCount }) => {
                    acc[repliedAt] = acc[repliedAt] || { repliedAt, replyCount: 0 }
                    acc[repliedAt].replyCount += replyCount
                    return acc
                }, {})
        )
        console.log(engagementGraph);
        // group by date
        return res.status(200).json(
            new apiResponse(200, {
                reply: allReply,
                totalReplies: allReply.length,
                engagementGraph
            })
        )
    } catch (error) {
        console.error("Error in getAllReply:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", [], error.message)
        )

    }


}