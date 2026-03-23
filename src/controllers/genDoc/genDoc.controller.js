import { getSupabaseClient } from "../../db/connections/connectdb.db.js";
import { generatedDocBucket } from "../../db/services/bucket/bucketNames.js";
import { getDbDoc } from "../../db/services/generatedDoc/getDbDoc.js";
import { generatedDocTable } from "../../db/tables.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime.js';

dayjs.extend(relativeTime);

export async function genDocStatus(req, res) {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json(new apiError(400, "Document ID is required"));
        }
        const data = await getDbDoc(id);
        if (!data) {
            return res.status(404).json(new apiError(404, "Document not found"));
        }

        // Calculate relative time from creation
        const createdAt = dayjs(data.created_at);
        const now = dayjs();
        const duration = now.diff(createdAt);
        const relativeTime = formatGeneratingTime(duration);

        // Calculate progress and estimated completion
        const progressInfo = calculateProgress(data.content);
        // Get public URL safely
        let publicUrl = "";
        console.log("Fetching public URL for fileBucketPath:", data.fileBucketPath);
        try {
            if (data.fileBucketPath.length > 0) {
                const supabaseClient = await getSupabaseClient();
                if (supabaseClient) {
                    const { data: urlData } = supabaseClient.storage.from(generatedDocBucket).getPublicUrl(data.fileBucketPath);
                    console.log("Public URL fetched successfully:", urlData);
                    publicUrl = urlData?.publicUrl || data.fileBucketPath;
                }
            }
        } catch (urlError) {
            console.warn("Failed to get public URL from Supabase, using original path:", urlError.message);
        }
        const enrichedData = {
            ...data,
            fileBucketPath: publicUrl,
            relativeTime,
            progress: {
                percentage: progressInfo.percentage,
                estimatedRemainingTime: progressInfo.estimatedRemainingTime,
                totalEstimatedTime: progressInfo.totalEstimatedTime
            },
            content: (Array.isArray(data.content) ? data.content : []).map(section => {
                const { content, ...nonContent } = section;
                return nonContent;
            })
        };

        console.log("Document status fetched successfully:", enrichedData);
        res.status(200).json(
            new apiResponse(200, enrichedData, "Document status fetched successfully")
        );
    } catch (error) {
        console.error("Error fetching document status:", error);
        res.status(500).json(
            new apiError(500, "Failed to fetch document status")
        );
    }
}

function formatGeneratingTime(durationMs) {
    const seconds = Math.floor(durationMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) {
        return `Generating for ${days} day${days > 1 ? 's' : ''}`;
    } else if (hours > 0) {
        return `Generating for ${hours} hour${hours > 1 ? 's' : ''}`;
    } else if (minutes > 0) {
        return `Generating for ${minutes} minute${minutes > 1 ? 's' : ''}`;
    } else {
        return `Generating for ${seconds} second${seconds !== 1 ? 's' : ''}`;
    }
}

function calculateProgress(content) {
    if (!Array.isArray(content) || content.length === 0) {
        return {
            percentage: 0,
            estimatedRemainingTime: "0 seconds",
            totalEstimatedTime: "0 seconds"
        };
    }

    let totalTasks = 0;
    let completedTasks = 0;
    let totalEstimatedSeconds = 0;
    let remainingSeconds = 0;

    content.forEach(section => {
        // Count internet searches (2 seconds each)
        const internetSearchCount = section.internetSearch ? section.internetSearch.length : 0;

        // Count visualizations (20 seconds each)
        const visualizationCount = section.visualization ? section.visualization.numOfVisualization || 0 : 0;

        // Content generation (30 seconds)
        const contentGeneration = 1;

        const sectionTotalTasks = internetSearchCount + visualizationCount + contentGeneration;
        const sectionEstimatedTime = (internetSearchCount * 5) + (visualizationCount * 30) + (contentGeneration * 50);

        totalTasks += sectionTotalTasks;
        totalEstimatedSeconds += sectionEstimatedTime;

        if (section.isCompleted) {
            completedTasks += sectionTotalTasks;
        } else if (section.isLoading) {
            // If currently loading, assume some tasks are completed
            completedTasks += Math.floor(sectionTotalTasks * 0.5); // Assume 50% done when loading
            remainingSeconds += sectionEstimatedTime * 0.5;
        } else {
            // Not started yet
            remainingSeconds += sectionEstimatedTime;
        }
    });

    const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return {
        percentage,
        estimatedRemainingTime: formatDuration(remainingSeconds),
        totalEstimatedTime: formatDuration(totalEstimatedSeconds)
    };
}

function formatDuration(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    if (minutes > 0) {
        return `${minutes} minute${minutes > 1 ? 's' : ''} ${remainingSeconds} second${remainingSeconds !== 1 ? 's' : ''}`;
    } else {
        return `${remainingSeconds} second${remainingSeconds !== 1 ? 's' : ''}`;
    }
}