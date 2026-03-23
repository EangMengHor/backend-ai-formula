import { supportTicketDb } from "../../db/services/MTR/support/storeSupport.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function supportTicket(req, res) {
    try {
        const { tags, desc, userId } = req.body;

        if (!userId || !desc || !tags) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "userId, description and tags are required.")
            );
        }

        const ticketData = await supportTicketDb({
            userId,
            desc,
            tags
        });

        return res.status(200).json(
            new apiResponse(200, ticketData, "Support ticket submitted successfully.")
        );
    } catch (error) {

        console.error("Error in supportTicket controller:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while submitting support ticket.")
        );

    }
}