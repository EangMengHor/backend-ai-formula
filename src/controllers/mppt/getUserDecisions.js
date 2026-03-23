import { apiError } from "../../services/rest/response/apiError.response.js";

export async function getUserDecisions(req, res) {
    try {

        const { userId } = req.query;

        if (!userId) {
            return res.status(400).json(
                new apiError({
                    statuscode: 400,
                    message: "userId query parameter is required"
                })
            )
        }




    } catch (error) {
        console.error("[MPPT][getUserDecisions] Error:", error.message);
        return res.status(500).json(
            new apiError({
                statuscode: 500,
                message: "Failed to fetch user decisions",
                details: error.message
            })
        )

    }
}