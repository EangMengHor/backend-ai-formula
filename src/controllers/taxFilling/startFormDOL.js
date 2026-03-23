import { form5500 } from "./form5500.js";
import { createNewFormEntry } from "../../db/services/DOLForm/createNewFormEntry.js";
import { MTR_Status_Codes } from "../../services/mtrStatusCode.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

/**
 * Starts Form 5500 filling process (fire-and-forget)
 * Creates a new database entry and starts background processing
 */
export async function startFormDOL(req, res) {
    try {
        const userId = req.user?.id;
        const { sessionId, userData } = req.body;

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

        // Validate userData format
        if (!userData || !Array.isArray(userData)) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "userData must be an array.")
            );
        }

        // Validate each userData item
        for (let i = 0; i < userData.length; i++) {
            const item = userData[i];

            if (typeof item.stepIndex !== 'number') {
                return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                    new apiError(MTR_Status_Codes.BAD_REQUEST, `userData[${i}]: stepIndex must be a number.`)
                );
            }

            if (typeof item.formRequest !== 'string' || !item.formRequest) {
                return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                    new apiError(MTR_Status_Codes.BAD_REQUEST, `userData[${i}]: formRequest must be a non-empty string.`)
                );
            }

            if (typeof item.description !== 'string' || !item.description) {
                return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                    new apiError(MTR_Status_Codes.BAD_REQUEST, `userData[${i}]: description must be a non-empty string.`)
                );
            }

            if (typeof item.isFileUploaded !== 'boolean') {
                return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                    new apiError(MTR_Status_Codes.BAD_REQUEST, `userData[${i}]: isFileUploaded must be a boolean.`)
                );
            }

            if (typeof item.fileVectorized !== 'boolean') {
                return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                    new apiError(MTR_Status_Codes.BAD_REQUEST, `userData[${i}]: fileVectorized must be a boolean.`)
                );
            }

            // If file is uploaded, validate uploadedFile object
            if (item.isFileUploaded) {
                if (!item.uploadedFile || typeof item.uploadedFile !== 'object') {
                    return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                        new apiError(MTR_Status_Codes.BAD_REQUEST, `userData[${i}]: uploadedFile must be an object when isFileUploaded is true.`)
                    );
                }

                if (typeof item.uploadedFile.name !== 'string' || !item.uploadedFile.name) {
                    return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                        new apiError(MTR_Status_Codes.BAD_REQUEST, `userData[${i}]: uploadedFile.name must be a non-empty string.`)
                    );
                }

                if (typeof item.uploadedFile.size !== 'number') {
                    return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                        new apiError(MTR_Status_Codes.BAD_REQUEST, `userData[${i}]: uploadedFile.size must be a number.`)
                    );
                }

                if (typeof item.uploadedFile.type !== 'string' || !item.uploadedFile.type) {
                    return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                        new apiError(MTR_Status_Codes.BAD_REQUEST, `userData[${i}]: uploadedFile.type must be a non-empty string.`)
                    );
                }

                if (typeof item.uploadedFile.lastModified !== 'number') {
                    return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                        new apiError(MTR_Status_Codes.BAD_REQUEST, `userData[${i}]: uploadedFile.lastModified must be a number.`)
                    );
                }
            } else {
                // If file is not uploaded, formData can be null or an object
                if (item.formData !== null && typeof item.formData !== 'object') {
                    return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                        new apiError(MTR_Status_Codes.BAD_REQUEST, `userData[${i}]: formData must be null or an object.`)
                    );
                }
            }
        }

        console.log(`[Start Form DOL] User ${userId} starting Form 5500 for session ${sessionId}`);

        // Create new database entry
        const formEntry = await createNewFormEntry({ userId, sessionId });
        console.log(`[Start Form DOL] Created form entry with ID: ${formEntry.id}`);

        // Start form filling process in background (fire-and-forget)
        form5500({ sessionId, formId: formEntry.id, userData, userId: userId, serviceId: req.serviceId, creditToDeduct: req.deductCredit })
            .then(result => {
                console.log(`[Start Form DOL] Background process completed for form ${formEntry.id}`);
            })
            .catch(error => {
                console.error(`[Start Form DOL] Background process failed for form ${formEntry.id}:`, error);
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
                "Form 5500 processing started successfully. Use the returned ID to poll for status."
            )
        );

    } catch (error) {
        console.error("[Start Form DOL] Error:", error);
        return res.status(MTR_Status_Codes.INTERNAL_SERVER_ERROR).json(
            new apiError(
                MTR_Status_Codes.INTERNAL_SERVER_ERROR,
                "An unexpected error occurred while starting Form 5500 processing.",
                error.message
            )
        );
    }
}
