import { storeProjectionDataDb } from "../../db/services/MTR/storeProjectionData.js";
import { apiError } from "../../services/rest/response/apiError.response.js";

export async function storeProjectionData(req, res) {
    try {

        const { formInput, output } = req.body;
        const userId = req.user.id;

        if (!formInput || !output) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "formInput and output are required")
            )
        }

        if (!userId) {
            return res.status(401).json(
                new apiError(401, "Unauthorized", "User not authenticated")
            )
        }

        const store = await storeProjectionDataDb({
            input: formInput,
            output,
            userId
        })

        if (!store) {
            return res.status(500).json(
                new apiError(500, "Internal Server Error", "An error occurred while storing projection data")
            )
        }

        return res.status(200).json({
            message: "Projection data stored successfully",
        })

    } catch (error) {

        console.error("Error in storeProjectionData:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while storing projection data")
        )

    }
}