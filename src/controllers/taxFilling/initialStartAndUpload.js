import { getFileOfChat } from "../../db/services/getFilesOfChat.js";
import { MTR_Status_Codes } from "../../services/mtrStatusCode.js";
import { taxFillingModule } from "../../services/taxFilling/index.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function initialStartAndUpload(req, res) {
    try {
        const userId = req.user.id;
        const { sessionId } = req.body;

        const files = await getFileOfChat(sessionId);

        if (!files?.namespace) {
            return res.status(MTR_Status_Codes.NOT_FOUND).json(
                new apiError(MTR_Status_Codes.NOT_FOUND, "No files found for the given session ID")
            );
        }

        const namespace = files.namespace;

        const taxFilling = new taxFillingModule({
            userFilesVectorStoreNamespace: namespace,
            sessionId: sessionId,
            userId: userId
        });
        await taxFilling.init();
        const result = await taxFilling.findInterrogation();

        return res.status(MTR_Status_Codes.SUCCESS).json(
            new apiResponse(MTR_Status_Codes.SUCCESS, result, "Tax filling module started successfully")
        );

    } catch (error) {

        return res.status(MTR_Status_Codes.INTERNAL_SERVER_ERROR).json(
            new apiError(MTR_Status_Codes.INTERNAL_SERVER_ERROR, "error starting tax filling: " + error.message, error)
        )

    }
}