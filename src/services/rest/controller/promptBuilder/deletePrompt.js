import { deleteUserPrompt } from "../../../../db/services/promptBuilder/deleteUserPrompt.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

export async function deletePrompt(req, res) {
    try {
        const { id, userId } = req.params;
        if (!id || !userId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Missing required fields: id, userId")
            );
        }

        const deletedPrompt = await deleteUserPrompt({ id, userId });

        return res.status(200).json(
            new apiResponse(200, "Prompt deleted successfully", deletedPrompt)
        );


    } catch (error) {

        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        )

    }
}