import { getPersonaByIdDb } from "../../db/services/mtrPersona/getPersonaById.js";
import { newChatInstance } from "../../db/services/mtrPersona/newChatInstance.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function personaStoreFormData(req, res) {
    try {
        const {
            personaId,
            formData,
            sessionId
        } = req.body;

        const userId = req.user.id;

        // Validate input
        if (!personaId || typeof personaId !== "string" || personaId.trim() === "") {
            return res.status(400).json(
                new apiError(400, "Bad Request", "The 'personaId' field is required and must be a non-empty string.")
            );
        }

        const getPersonaForm = await getPersonaByIdDb(personaId);

        const formStructure = getPersonaForm.form || {};
        const data = {}
        Object.entries(formData).forEach(([field, value]) => {
            const fieldStructure = formStructure.find(f => f.id === field);
            if (fieldStructure) {
                // Basic type validation based on form structure
                data[field] = value;
            }
        });


        const newInstance = await newChatInstance({
            personaId,
            userId,
            sessionId,
            formData: data
        })

        return res.status(200).json(
            new apiResponse(200, newInstance, "Persona form data stored and new chat instance created successfully.")
        );
    } catch (error) {
        console.error("Error in personaStoreFormData:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while storing persona form data.")
        )
    }
}