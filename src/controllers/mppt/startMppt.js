import { MPPT } from "../../services/lang/mppt/index.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

export async function startMppt(req, res) {
    try {
        const { chatMemory, prompt, userId, sessionId, isInternetSearch, arxKnowledgeGuardrail } = req.body || {};

        //validate inputs
        if (!prompt || typeof prompt !== "string" || prompt.trim() === "" || prompt.length > 5000) {
            return res.status(400).json({
                statuscode: 400,
                message: "Invalid prompt. Prompt must be a non-empty string with a maximum length of 5000 characters."
            })
        }

        if (Array.isArray(chatMemory) && chatMemory.some((msg) => {
            const isValidRole = ["user", "assistant", "system"].includes(msg.role);
            const isValidContent = typeof msg.content === "string" && msg.content.trim() !== "" && msg.content.length <= 5000;
            return typeof msg !== "object" || !isValidRole || !isValidContent;
        })) {
            return res.status(400).json({
                statuscode: 400,
                message: "Invalid chatMemory. chatMemory must be an array of messages with 'role' and 'content' properties. Role must be 'user', 'assistant', or 'system'. Content must be a non-empty string with maximum 5000 characters. Example: [{ role: 'user', content: 'Hello' }, { role: 'assistant', content: 'Hi there!' }]"
            })
        }

        //create MPPT job in DB
        const jobObj = {
            prompt,
            chatMemory: chatMemory || [],
            userId: userId || null,
            sessionId: sessionId || null,
            isInternetSearchEnabled: isInternetSearch || true,
            ARXKnowledgeGuardrail: arxKnowledgeGuardrail || false
        }

        const obj = new MPPT(jobObj)
        const jobId = await obj.storeNewJobInDb();
        // fire and forget
        obj.init();

        return res.status(200).json(
            new apiResponse(200, { jobId }, "MPPT process started successfully")
        );
    } catch (error) {
        console.error("[MPPT][startMppt] Error:", error.message);
        return res.status(500).json(
            new apiError(500, "Failed to start MPPT process", error.message)
        )
    }
}