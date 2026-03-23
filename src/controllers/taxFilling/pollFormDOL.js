import { getFormById } from "../../db/services/DOLForm/getFormById.js";
import { MTR_Status_Codes } from "../../services/mtrStatusCode.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

/**
 * Polls the status of a Form 5500 entry
 * Protected: only the owner can access their form
 */
export async function pollFormDOL(req, res) {
    try {
        const userId = req.user?.id;
        const { id } = req.params;

        if (!id) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "Form ID is required.")
            );
        }

        if (!userId) {
            return res.status(MTR_Status_Codes.UNAUTHORIZED).json(
                new apiError(MTR_Status_Codes.UNAUTHORIZED, "User authentication required.")
            );
        }

        console.log(`[Poll Form DOL] User ${userId} polling form ${id}`);

        // Fetch form data
        const formData = await getFormById(id);

        if (!formData) {
            return res.status(MTR_Status_Codes.NOT_FOUND).json(
                new apiError(MTR_Status_Codes.NOT_FOUND, "Form not found.")
            );
        }

        // Security check: ensure user owns this form
        if (formData.userId !== userId) {
            console.warn(`[Poll Form DOL] User ${userId} attempted to access form ${id} owned by ${formData.userId}`);
            return res.status(MTR_Status_Codes.FORBIDDEN).json(
                new apiError(MTR_Status_Codes.FORBIDDEN, "You do not have permission to access this form.")
            );
        }

        // Determine status
        let status = "processing";
        if (formData.isError) {
            status = "error";
        } else if (formData.fileUrl) {
            status = "completed";
        }

        // Return form data
        return res.status(MTR_Status_Codes.SUCCESS).json(
            new apiResponse(
                MTR_Status_Codes.SUCCESS,
                {
                    id: formData.id,
                    sessionId: formData.sessionId,
                    created_at: formData.created_at,
                    status: status,
                    fileUrl: formData.fileUrl,
                    userReview: formData.userReview,
                    isError: formData.isError,
                    errorMessage: formData.errorMessage
                },
                "Form status retrieved successfully."
            )
        );

    } catch (error) {
        console.error("[Poll Form DOL] Error:", error);
        return res.status(MTR_Status_Codes.INTERNAL_SERVER_ERROR).json(
            new apiError(
                MTR_Status_Codes.INTERNAL_SERVER_ERROR,
                "An unexpected error occurred while polling form status.",
                error.message
            )
        );
    }
}
