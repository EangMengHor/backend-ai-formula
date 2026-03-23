import { getChatData } from "../../../../db/services/getChatData";
import { getFileOfChat } from "../../../../db/services/getFilesOfChat";
import { MTR_Status_Codes } from "../../../../services/mtrStatusCode";
import { apiError } from "../../../../services/rest/response/apiError.response";

// Import the EFile class for Form 5500 e-filing
import { EFile } from "../../../../services/rest/mtr/e-filling/form-5500/index.js";

export async function eFillingForm5500(req, res) {
    try {

        const { sessionId } = req.body;


        if (!sessionId) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "Bad Request", "Session ID is required")
            );
        }

        const chat = await getFileOfChat(sessionId);
        if (!chat) {
            return res.status(MTR_Status_Codes.NOT_FOUND).json(
                new apiError(MTR_Status_Codes.NOT_FOUND, "Not Found", "No chat data found for the provided session ID")
            );
        }

        const namespace = chat.namespace;

        console.log(`[eFillingForm5500] Starting Form 5500 e-filing for session: ${sessionId}, namespace: ${namespace}`);

        // Initialize and run the e-filing workflow
        const eFiler = new EFile({
            namespace: namespace,
            sessionId: sessionId
        });

        // Execute the e-filing workflow
        const result = await eFiler.init();

        // Check if the e-filing was successful
        if (result.success) {
            console.log(`[eFillingForm5500] E-filing completed successfully for session: ${sessionId}`);
            return res.status(MTR_Status_Codes.SUCCESS).json({
                success: true,
                message: "Form 5500 e-filing completed successfully",
                data: {
                    sessionId: sessionId,
                    outputDir: result.outputDir,
                    xmlPath: result.xmlPath,
                    summaryPath: result.summaryPath,
                    valuesPath: result.valuesPath,
                    validation: result.validation,
                    fieldsExtracted: result.fieldsExtracted,
                    missingFields: result.missingFields || []
                }
            });
        } else {
            console.error(`[eFillingForm5500] E-filing failed for session: ${sessionId}`, result.errors);
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(
                    MTR_Status_Codes.BAD_REQUEST,
                    "E-Filing Failed",
                    result.errors || "Failed to generate valid Form 5500 XML",
                    {
                        errors: result.errors,
                        missingFields: result.missingFields,
                        validation: result.validation
                    }
                )
            );
        }

    } catch (error) {

        console.error("Error in eFillingForm5500:", error);
        return res.status(500).json(
            new apiError(MTR_Status_Codes.INTERNAL_SERVER_ERROR, "Internal Server Error", "An error occurred while processing Form 5500 e-filing", { error: error.message })
        );

    }
}