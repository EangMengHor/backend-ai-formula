import { getStateDataFromDb } from "../../../../db/services/MTR/getStateDataFromDb.js";
import { deductCredit } from "../../../mtr/deductCredit.js";
import { apiResponse } from "../../response/apiResponse.response.js";

export async function getStateProjectionData(req, res) {
    try {
        const { state } = req.params;

        if (!state) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "State parameter is required")
            )
        }

        const data = await getStateDataFromDb(state);

        if (!data || !data.json) {
            return res.status(404).json(
                new apiError(404, "Not Found", "No data found for the specified state")
            )
        }

        const deduct = await deductCredit(req.user.id, req.serviceId, req.deductCredit);
        res.status(200).json(
            new apiResponse(200, data.json, "State projection data retrieved successfully")
        );
    } catch (error) {
        res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        )
    }
}