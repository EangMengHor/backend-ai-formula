import { getAllPersonaDb } from "../../db/services/mtrPersona/getAllPersona.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function getAllPersonas(_, res) {
    try {
        const personas = await getAllPersonaDb();
        return res.status(200).json(
            new apiResponse(200, personas, "Personas fetched successfully")
        );
    } catch (error) {
        console.error("Error in getAllPersonas controller:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while fetching personas.")
        );
    }
}