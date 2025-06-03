import { getAllAutomationOfUser } from "../../../../../db/services/agenticAutomation/getAllAutomationOfUser.js";
import { getUserAutomation } from "../../../../../db/services/agenticAutomation/getUserAutomation.js";
import { apiError } from "../../../response/apiError.response.js";
import { apiResponse } from "../../../response/apiResponse.response.js";

export async function getAutomationsByUserId(req, res) {
    try {
        const userId = req.user.id; // Assuming user ID is stored in req.user by the JWT middleware}
        if (!userId) {
            return res.status(400).json({ error: "User ID is required" });
        }

        const data = await getUserAutomation(userId)

        if (data.length == 0) {
            return res.status(200).json(
                new apiResponse(200, [], "You Dont Have Any Automation ! Tell ARX To Create One !")
            )
        }

        return res.status(200).json(
            new apiResponse(200, data, "All Automations Fetched Successfully")
        )
    } catch (error) {
        console.error("Error in getAutomationsByUserId:", error);
        return res.status(500).json(
            new apiError(500, error.message)
        )

    }
}