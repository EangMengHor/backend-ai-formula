import { getPersonaByIdDb } from "../../db/services/mtrPersona/getPersonaById.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getFormByPersonaId(req, res) {
    try {
        const { personaId } = req.params;

        if (!personaId || typeof personaId !== "string" || personaId.trim() === "") {
            return res.status(400).json(
                new apiError(400, "Bad Request", "The 'personaId' parameter is required and must be a non-empty string.")
            );
        }

        const data = await getPersonaByIdDb(personaId);
        if (!data) {
            return res.status(404).json(
                new apiError(404, "Not Found", `No persona found with ID: ${personaId}`)
            );
        }
        delete data?.prompt;
        delete data?.created_at;
        return res.status(200).json(
            new apiResponse(200, data, "Form fetched successfully by persona ID.")
        )
    } catch (error) {

        console.error("Error in getFormByPersonaId controller:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error" + error?.message, "An error occurred while fetching form by persona ID.")
        );

    }
}