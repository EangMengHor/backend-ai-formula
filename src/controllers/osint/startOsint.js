import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { OSINTEasy } from "./OSINTEasy.js";

export async function startOsint(req, res) {
    try {

        const { query, type } = req.body;

        if (!query || typeof query !== 'string' || query.trim() === '' || query.length > 500) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Query is required and must be a string (max 500 characters).")
            );
        }

        const validTypes = ['email', 'phone', 'name', 'username'];
        if (!type || typeof type !== 'string' || !validTypes.includes(type.toLowerCase())) {
            return res.status(400).json(
                new apiError(400, "Bad Request", `Type is required and must be one of the following: ${validTypes.join(', ')}.`)
            );
        }

        // Initialize OSINTEasy with configuration
        const osint = new OSINTEasy({
            maxApiCalls: 50,      // Max 50 API calls
            maxDuration: 320000,  // 5 minutes max
            enrichTopN: 10         // Enrich top 5 discoveries
        });

        // Run the investigation
        console.log(`[OSINT] Starting investigation for: ${query} (${type})`);
        const result = await osint.investigate(query, type.toLowerCase());

        // Return the result
        if (result.success) {
            return res.status(200).json(
                new apiResponse(200, result, "OSINT investigation completed successfully.")
            );
        } else {
            return res.status(400).json(
                new apiError(400, "Investigation Failed", result.error || "OSINT investigation failed.")
            );
        }

    } catch (error) {
        console.error("[OSINT] Error:", error);
        return res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while starting OSINT investigation.")
        );
    }
}