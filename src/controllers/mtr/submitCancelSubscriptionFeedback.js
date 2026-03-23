import { storeCancelSubscriptionFeedback } from "../../db/services/MTR/storeCancelSubscriptionFeedback.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function submitCancelSubscriptionFeedback(req, res) {
    try {
        const { tags, description } = req.body;
        const userId = req.user.id;

        if (!userId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "User ID is required")
            );
        }

        // Validate tags is an array
        if (!Array.isArray(tags)) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Tags must be an array")
            );
        }

        const feedbackData = await storeCancelSubscriptionFeedback({
            userId,
            tags,
            description: description || null
        });

        return res.status(200).json(
            new apiResponse(200, {
                success: true,
                feedback: feedbackData
            }, "Feedback submitted successfully")
        );
    } catch (error) {
        console.error("Error in submitCancelSubscriptionFeedback controller:", error);
        res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while submitting feedback")
        );
    }
}
