import { getChatsByUserId } from "../../../../db/services/getChatsByUserId.js";
import { getProjectionByUserId } from "../../../../db/services/MTR/getProjectionsByUserId.js";
import { getUserPersonaSession } from "../../../../db/services/mtrPersona/getUserPersonaSessions.js";
import { getAllFormsByUserId } from "../../../../db/services/DOLForm/getAllFormsByUserId.js";
import { getAllEFillingByUserId } from "../../../../db/services/EFilling/getAllEFillingByUserId.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";

export async function getUserHistory(req, res) {
    try {
        const userId = req.user.id;
        if (!userId) {
            return res.status(401).json(
                new apiError(401, "User not authenticated", "Unauthorized")
            )
        }

        // fetch 1040 amendment jobs
        const session = await getChatsByUserId(userId)
        const projectionData = await getProjectionByUserId(userId)
        const expertAiData = await getUserPersonaSession(userId)
        const dolForms = await getAllFormsByUserId(userId)
        const eFillingForms = await getAllEFillingByUserId(userId)
        let hist = []
        console.log("Sessions found for user:", session, projectionData);
        hist.push(...session.map((sess) => ({
            type: "amendment",
            sessionId: sess.sessionid,
            createdAt: sess.created_at,
        })))

        hist.push(...projectionData.map((proj) => ({
            type: "projection",
            sessionId: proj.id,
            createdAt: proj.created_at,
        })))
        hist.push(...expertAiData.map((persona) => ({
            type: "persona",
            sessionId: persona.sessionId,
            createdAt: persona.created_at,
        })))
        hist.push(...dolForms.map((form) => ({
            type: "form5500",
            formId: form.id,
            sessionId: form.sessionId,
            createdAt: form.created_at,
            status: form.isError ? "error" : (form.fileUrl ? "completed" : "processing"),
            fileUrl: form.fileUrl
        })))
        hist.push(...eFillingForms.map((eFilling) => ({
            type: "efiling",
            formId: eFilling.id,
            sessionId: eFilling.sessionId,
            createdAt: eFilling.created_at,
            status: eFilling.isError ? "error" : (eFilling.XML ? "completed" : "processing"),
            form: eFilling.form
        })))
        return res.status(200).json(
            new apiResponse(200, hist, "User history retrieved successfully")
        );

    } catch (error) {

        console.error("Error in getUserHistory:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while retrieving user history")
        );
    }
}