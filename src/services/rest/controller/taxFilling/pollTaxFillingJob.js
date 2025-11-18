import { getJobById } from "../../../../db/services/taxFilling/getJobById.js";
import { MTR_Status_Codes } from "../../../mtrStatusCode.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

export async function pollTaxFillingJob(req, res) {
    try {

        const { jobId } = req.params;
        const userId = req.user.id;

        const data = await getJobById(jobId);

        if (!data || data.userId !== userId) {
            return res.status(MTR_Status_Codes.NOT_FOUND).json(
                new apiError(MTR_Status_Codes.NOT_FOUND, "Tax filling job not found")
            );
        }

        return res.status(MTR_Status_Codes.SUCCESS).json(
            new apiResponse(MTR_Status_Codes.SUCCESS, data, "Tax filling job fetched successfully")
        )
    } catch (error) {

        return res.status(500).json(
            new apiError(MTR_Status_Codes.INTERNAL_SERVER_ERROR, "Error polling tax filling job: " + error.message, error)
        );

    }
}