import { apiError } from "../../services/rest/response/apiError.response.js";
import { wrapWithRetry } from "../../utils/utils.js";
import { generateTriggerMetadata } from "./modules/generateTriggerMetadata.js";
import { saveWorkflow } from "../../db/services/trigger/saveWorkflow.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";

const generateTriggerMetadataWithRetry = wrapWithRetry(generateTriggerMetadata)
const saveWorkflowWithRetry = wrapWithRetry(saveWorkflow)

export async function storeConditionalTrigger(req, res) {
    try {
        console.log("storeConditionalTrigger called with body:", req.body);

        const { workflow, prompt, type, outputFormat, userId, email } = req.body;

        // sanity 1: check workflow
        if (!workflow || !Array.isArray(workflow) || workflow.length == 0) {
            console.log("Invalid workflow:", workflow);
            return res.status(400).json(
                new apiError(400, "Workflow cannot be empty")
            );
        }

        if (!userId) {
            console.log("Invalid userId:", userId);
            return res.status(400).json(
                new apiError(400, "User ID cannot be empty")
            );
        }

        if (!prompt || !type || !outputFormat) {
            console.log("Missing prompt/type/outputFormat:", { prompt, type, outputFormat });
            return res.status(400).json(
                new apiError(400, "Prompt, type and outputFormat cannot be empty")
            );
        }
        if (type !== "conditional") {
            console.log("Invalid type:", type);
            return res.status(400).json(
                new apiError(400, `Type must be one of the following: conditional`)
            );
        }

        if (!email) {
            return res.status(400).json(
                new apiError(400, "Email cannot be empty")
            )
        }

        // generate name
        const triggerMetadata = await generateTriggerMetadataWithRetry({
            prompt,
            workflow
        });
        console.log("Generated name:", triggerMetadata.name);

        const data = await saveWorkflowWithRetry({
            name: triggerMetadata.name,
            priority: triggerMetadata.priority,
            workflow,
            prompt,
            type,
            outputFormat,
            userId: userId,
            nextRun: new Date().toISOString(),
            email
        })
        console.log("🚀 Trigger created successfully:", data);
        return res.status(200).json(
            new apiResponse(200, data, "Trigger created successfully")
        )
    } catch (error) {
        console.error("Error storing conditional trigger:", error.message, error);
        return res.status(500).json(
            new apiError(500, `Internal Server Error While storing the data ${error.message}`)
        );
    }
}