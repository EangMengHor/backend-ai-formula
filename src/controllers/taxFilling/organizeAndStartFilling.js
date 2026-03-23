import { getFileOfChat } from "../../db/services/getFilesOfChat.js";
import { getJobById } from "../../db/services/taxFilling/getJobById.js";
import { MTR_Status_Codes } from "../../services/mtrStatusCode.js";
import { taxFillingModule } from "../../services/taxFilling/index.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function organizeAndStartFilling(req, res) {
    try {
        const { jobId } = req.body;
        const userId = req.user.id;
        if (!jobId) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "jobId is required")
            );
        }
        const sessionId = await getJobById(jobId).then(job => job.sessionId);
        if (!sessionId) {
            return res.status(MTR_Status_Codes.BAD_REQUEST).json(
                new apiError(MTR_Status_Codes.BAD_REQUEST, "sessionId is required")
            );
        }
        const chatInstance = await getFileOfChat(sessionId);
        const newTaxFilling = new taxFillingModule({
            sessionId: sessionId,
            jobId: jobId,
            userFilesVectorStoreNamespace: chatInstance.namespace,
            userId: userId,
            req: req
        })

        await newTaxFilling.init();
        const result = await newTaxFilling.organizeTaxFillingDocument();

        // fire and forget
        newTaxFilling.startAgent();

        return res.status(MTR_Status_Codes.SUCCESS).json(
            new apiResponse(MTR_Status_Codes.SUCCESS, result, "Tax filling job organized and started successfully")
        );

    } catch (error) {

        return res.status(MTR_Status_Codes.INTERNAL_SERVER_ERROR).json(
            new apiError(MTR_Status_Codes.INTERNAL_SERVER_ERROR, "error in interogation file provided: " + error.message, error)
        );

    }
}