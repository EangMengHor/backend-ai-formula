
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezonePlugin from "dayjs/plugin/timezone.js";
import { saveWorkflow } from "../../db/services/trigger/saveWorkflow.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { generateTriggerMetadata } from "./modules/generateTriggerMetadata.js";
import { wrapWithRetry } from "../../utils/utils.js";
import { computeNextRunUTC, validateTriggerConfig } from "../../services/triggerDateModule.js";

dayjs.extend(utc);
dayjs.extend(timezonePlugin);
const generateTriggerMetadataWithRetry = wrapWithRetry(generateTriggerMetadata)
const saveWorkflowWithRetry = wrapWithRetry(saveWorkflow)

export async function storeUnconditionalTrigger(req, res) {
    try {
        console.log("storeUnconditionalTrigger called with body:", req.body);
        const {
            prompt,
            type,
            outputFormat,
            frequency = "",
            times = [],
            weekDays = [],
            monthDays = [],
            timezone = "",
            isAgentInvokation = false,
            userId,
            email,
            isDocGen
        } = req.body;

        // Basic validation
        if (!prompt) return res.status(400).json(new apiError(400, "Prompt cannot be empty"));
        if (type !== "unconditional") {
            return res.status(400).json(new apiError(400, `Type must be 'unconditional'`));
        }
        if (!outputFormat) return res.status(400).json(new apiError(400, "Output format cannot be empty"));
        if (!userId) {
            return res.status(400).json(new apiError(400, "User ID cannot be empty"));
        }
        if (!email) {
            return res.status(400).json(new apiError(400, "Email cannot be empty"));
        }

        // Use validation from the trigger date module
        const triggerConfig = { frequency, times, weekDays, monthDays, timezone };
        const validation = validateTriggerConfig(triggerConfig);

        if (!validation.isValid) {
            return res.status(400).json(new apiError(400, validation.errors.join("; ")));
        }

        // Compute next run in UTC using the separate module
        const { nextRunUTC } = computeNextRunUTC({ frequency, times, weekDays, monthDays, timezone });
        console.log("Computed nextRunUTC:", nextRunUTC);

        const triggerMetadata = await generateTriggerMetadataWithRetry({
            prompt,
            frequency,
            times,
            weekDays,
            monthDays,
        });
        console.log("Generated name:", triggerMetadata);

        // Pass all to saveWorkflow
        const saved = await saveWorkflowWithRetry({
            name: triggerMetadata.name || `${type} trigger`,
            type,
            outputFormat,
            prompt,
            frequency,
            times,
            weekDays,
            monthDays,
            timezone,
            // Extra computed field
            nextRun: nextRunUTC,
            userId,
            priority: 0,
            isAgentInvokation,
            email,
            isDocGen 
        });
        console.log("Saved workflow:", saved);

        return res.status(201).json(
            new apiResponse(200, saved, "Trigger saved successfully !")
        );

    } catch (error) {
        console.error("Error storing unconditional trigger:", error.message, error);
        return res.status(500).json(
            new apiError(500, `Internal Server Error While storing the data ${error.message}`)
        );
    }
}
