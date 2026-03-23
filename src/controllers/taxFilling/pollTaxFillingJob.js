import { getRedisData } from "../../db/connections/redis.js";
import { getJobById } from "../../db/services/taxFilling/getJobById.js";
import { MTR_Status_Codes } from "../../services/mtrStatusCode.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function pollTaxFillingJob(req, res) {
    try {

        const { jobId } = req.params;
        const userId = req.user.id;

        const data = await getJobById(jobId);
        console.log(data)


        // TODO: activate in production
        // if (!data || data.userId !== userId) {
        //     return res.status(MTR_Status_Codes.NOT_FOUND).json(
        //         new apiError(MTR_Status_Codes.NOT_FOUND, "Tax filling job not found")
        //     );
        // }

        // Organize data by form name
        const formDataMap = new Map();

        // Process reviewSuggestedByAI
        if (data.reviewSuggestedByAI && Array.isArray(data.reviewSuggestedByAI)) {
            data.reviewSuggestedByAI.forEach(review => {
                if (!formDataMap.has(review.formName)) {
                    formDataMap.set(review.formName, {
                        formName: review.formName,
                        liveLink: null,
                        reviewSuggestedByAI: [],
                        loadingLogs: []
                    });
                }
                formDataMap.get(review.formName).reviewSuggestedByAI.push(review);
            });
        }

        // Process loadingLogs
        if (data.loadingLogs && Array.isArray(data.loadingLogs)) {
            data.loadingLogs.forEach(log => {
                if (!formDataMap.has(log.formName)) {
                    formDataMap.set(log.formName, {
                        formName: log.formName,
                        liveLink: null,
                        reviewSuggestedByAI: [],
                        loadingLogs: []
                    });
                }
                formDataMap.get(log.formName).loadingLogs.push(log);
            });
        }

        // Process liveFilePreview
        if (data.liveFilePreview && Array.isArray(data.liveFilePreview)) {
            data.liveFilePreview.forEach(liveFile => {
                if (!formDataMap.has(liveFile.formName)) {
                    formDataMap.set(liveFile.formName, {
                        formName: liveFile.formName,
                        liveLink: null,
                        reviewSuggestedByAI: [],
                        loadingLogs: []
                    });
                }
                formDataMap.get(liveFile.formName).liveLink = liveFile.link;
            });
        }

        // Convert map to array
        const formsData = Array.from(formDataMap.values());

        // Calculate file status for each form in filesBeingFilled
        const fileStatus = (data.filesBeingFilled || []).map(fileInfo => {
            const formName = fileInfo.formName;
            const formData = formDataMap.get(formName);
            const logs = formData?.loadingLogs || [];

            // If no logs exist for this form, return "none"
            if (logs.length === 0) {
                return { formName, status: 'none' };
            }

            // Helper function to check if a log message matches a pattern
            const hasLog = (pattern) => logs.some(log => {
                if (typeof pattern === 'string') {
                    return log.c === pattern;
                }
                return pattern.test(log.c);
            });

            // Helper to find index of log matching pattern
            const findLogIndex = (pattern) => logs.findIndex(log => {
                if (typeof pattern === 'string') {
                    return log.c === pattern;
                }
                return pattern.test(log.c);
            });

            // Check for "complete" status
            if (hasLog('complete')) {
                return { formName, status: 'completed' };
            }

            // Check for "audit" status: has "Running review agent" and either "complete" or "Filling X fields" after it
            const reviewAgentIndex = findLogIndex(/Iteration \d+: Running review agent/);
            if (reviewAgentIndex !== -1) {
                // Check if there's a "complete" or "Filling X fields" after the review agent
                const logsAfterReview = logs.slice(reviewAgentIndex + 1);
                const hasCompleteAfter = logsAfterReview.some(log => log.c === 'complete');
                const hasFillingAfter = logsAfterReview.some(log => /Filling \d+ fields?/.test(log.c));

                if (hasCompleteAfter || hasFillingAfter) {
                    return { formName, status: 'audit' };
                }
            }

            // Check for "fill" status: has "Filling X fields" and NO "Running review agent" or "complete" after it
            const fillingPattern = /Filling \d+ fields?/;
            const lastFillingIndex = logs.reduce((lastIdx, log, idx) => {
                return fillingPattern.test(log.c) ? idx : lastIdx;
            }, -1);

            if (lastFillingIndex !== -1) {
                const logsAfterFilling = logs.slice(lastFillingIndex + 1);
                const hasReviewAfter = logsAfterFilling.some(log => /Running review agent/.test(log.c));
                const hasCompleteAfter = logsAfterFilling.some(log => log.c === 'complete');

                if (!hasReviewAfter && !hasCompleteAfter) {
                    return { formName, status: 'fill' };
                }
            }

            // Default to "none"
            return { formName, status: 'none' };
        });

        // Construct organized response
        const organizedData = {
            sessionId: data.sessionId,
            organizedFiles: data.organizedFiles || [],
            isLoading: data.isLoading,
            isError: data.isError,
            errorMessage: data.errorMessage,
            userId: data.userId,
            taxFillingFileUrl: data.taxFillingFileUrl,
            formsData: formsData,
            fileStatus: fileStatus
        };

        return res.status(MTR_Status_Codes.SUCCESS).json(
            new apiResponse(MTR_Status_Codes.SUCCESS, organizedData, "Tax filling job fetched successfully")
        )
    } catch (error) {

        return res.status(500).json(
            new apiError(MTR_Status_Codes.INTERNAL_SERVER_ERROR, "Error polling tax filling job: " + error.message, error)
        );

    }
}