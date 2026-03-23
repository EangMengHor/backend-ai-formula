import { EFile } from "../../services/mtr/e-filling/form-5500/index.js";
import { storeNewEntry } from "../../db/services/EFilling/storeNewEntry.js";
import { getFileOfChat } from "../../db/services/getFilesOfChat.js";
import { MTR_Status_Codes } from "../../services/mtrStatusCode.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

/**
 * Starts e-filling Form 5500 process (fire-and-forget)
 * Creates a new database entry and starts background processing
 */
export async function startEFilling(req, res) {
    try {
        const userId = req.user?.id;
        const { sessionId } = req.body;
        const serviceId = req.serviceId;
        const creditToDeduct = req.deductCredit;

        if (!sessionId) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "Session ID is required.")
            );
        }

        if (!userId) {
            return res.status(MTR_Status_Codes.UNAUTHORIZED).json(
                new apiError(MTR_Status_Codes.UNAUTHORIZED, "User authentication required.")
            );
        }

        console.log(`[Start E-Filling] User ${userId} starting e-filling for session ${sessionId}`);

        // Get namespace from session
        const chat = await getFileOfChat(sessionId);
        if (!chat || !chat.namespace) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(
                    MTR_Status_Codes.BAD_REQUEST,
                    "No files found for this session. Please upload documents first."
                )
            );
        }

        const namespace = chat.namespace;
        console.log(`[Start E-Filling] Found namespace: ${namespace}`);

        // Create new database entry
        const formEntry = await storeNewEntry({ userId, sessionId });
        console.log(`[Start E-Filling] Created e-filling entry with ID: ${formEntry.id}`);

        // Start e-filling process in background (fire-and-forget)
        new EFile({
            namespace,
            sessionId,
            formId: formEntry.id,
            userId,
            serviceId,
            creditToDeduct
        })
            .init()
            .then(result => {
                console.log(`[Start E-Filling] Background process completed for entry ${formEntry.id}`);
            })
            .catch(error => {
                console.error(`[Start E-Filling] Background process failed for entry ${formEntry.id}:`, error);
            });

        // Return immediately with the created entry
        return res.status(MTR_Status_Codes.SUCCESS).json(
            new apiResponse(
                MTR_Status_Codes.SUCCESS,
                {
                    id: formEntry.id,
                    sessionId: formEntry.sessionId,
                    created_at: formEntry.created_at,
                    isError: formEntry.isError
                },
                "E-filing Form 5500 processing started. Use the returned ID to poll for status."
            )
        );

    } catch (error) {
        console.error("[Start E-Filling] Error:", error);
        return res.status(MTR_Status_Codes.INTERNAL_SERVER_ERROR).json(
            new apiError(
                MTR_Status_Codes.INTERNAL_SERVER_ERROR,
                "An unexpected error occurred while starting e-filling processing.",
                error.message
            )
        );
    }
}
