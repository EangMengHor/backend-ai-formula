import { savePromptDb } from "../../db/services/promptBuilder/savePrompt.js";
import { filesSchema, formatSchema } from "../../services/email-outreach/schema.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function savePrompt(req, res) {
    try {
        const {
            prompt,
            promptName,
            userId,
            format = "normal",
            templates = [],
        } = req.body;

        if (!userId) {
            return res.status(400).json(
                new apiError(400, "Bad Request: 'userId' is required")
            );
        }

        if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
            return res.status(400).json(
                new apiError(400, "Bad Request: 'prompt' is required and cannot be empty")
            );
        }

        if (!promptName || typeof promptName !== "string" || promptName.trim().length === 0) {
            return res.status(400).json(
                new apiError(400, "Bad Request: 'promptName' is required and cannot be empty")
            );
        }

        if (!format || !formatSchema.safeParse(format).success) {
            return res.status(400).json(
                new apiError(400, "Bad Request: 'format' is invalid")
            );
        }

        if (!Array.isArray(templates) || !filesSchema.safeParse(templates).success) {
            return res.status(400).json(
                new apiError(400, "Bad Request: 'templates' is invalid")
            );
        }

        const savedPrompt = await savePromptDb({
            prompt,
            promptName,
            userId,
            format,
            templates
        })

        if (!savedPrompt) {
            throw new Error("Failed to save prompt");
        }

        return res.status(200).json(
            new apiResponse(200, savedPrompt, "Prompt saved successfully")
        );

    } catch (error) {

        console.error("Error in savePrompt:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error" + error?.message)
        );

    }
}