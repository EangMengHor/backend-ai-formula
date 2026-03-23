import { getEntryById } from "../../db/services/EFilling/getEntryById.js";
import { MTR_Status_Codes } from "../../services/mtrStatusCode.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

/**
 * Polls the status of an e-filling entry
 * Protected: only the owner can access their entry
 * Always returns 200 unless authentication fails (403)
 */
export async function pollEFilling(req, res) {
    try {
        const userId = req.user?.id;
        const { id } = req.params;

        if (!id) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "Entry ID is required.")
            );
        }

        if (!userId) {
            return res.status(MTR_Status_Codes.UNAUTHORIZED).json(
                new apiError(MTR_Status_Codes.UNAUTHORIZED, "User authentication required.")
            );
        }

        console.log(`[Poll E-Filling] User ${userId} polling entry ${id}`);

        // Fetch entry data
        const formData = await getEntryById(id);

        // If entry not found, return 200 with not_found status (NOT 404)
        if (!formData) {
            return res.status(MTR_Status_Codes.SUCCESS).json(
                new apiResponse(
                    MTR_Status_Codes.SUCCESS,
                    {
                        status: "not_found"
                    },
                    "Entry not found"
                )
            );
        }

        // Security check: ensure user owns this entry (ONLY case where we return 403)
        if (formData.userId !== userId) {
            console.warn(`[Poll E-Filling] User ${userId} attempted to access entry ${id} owned by ${formData.userId}`);
            return res.status(MTR_Status_Codes.FORBIDDEN).json(
                new apiError(MTR_Status_Codes.FORBIDDEN, "You do not have permission to access this entry.")
            );
        }

        // Determine derived status field
        let status = "processing";
        if (formData.isError) {
            status = "error";
        } else if (formData.XML) {
            status = "completed";
        }

        // Always return 200 with all entry fields + computed status
        return res.status(MTR_Status_Codes.SUCCESS).json(
            new apiResponse(
                MTR_Status_Codes.SUCCESS,
                {
                    id: formData.id,
                    sessionId: formData.sessionId,
                    created_at: formData.created_at,
                    status: status,
                    XML: formData.XML,
                    form: formData.form,
                    reviewForUser: formData.reviewForUser,
                    isError: formData.isError,
                    errorMessage: formData.errorMessage
                },
                "Entry status retrieved successfully."
            )
        );

    } catch (error) {
        console.error("[Poll E-Filling] Error:", error);
        // Even on server error, return 200 to maintain polling behavior
        return res.status(MTR_Status_Codes.SUCCESS).json(
            new apiResponse(
                MTR_Status_Codes.SUCCESS,
                {
                    status: "error",
                    errorMessage: "An error occurred while polling entry status."
                },
                "Server error occurred."
            )
        );
    }
}
