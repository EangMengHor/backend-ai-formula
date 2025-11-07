import { comparePassword } from "../db/services/auth/becrypt.js";
import { getApiKey } from "../db/services/MTR/apiKey/getApiKey.js";
import { MTR_Status_Codes } from "../services/mtrStatusCode.js";
import { apiError } from "../services/rest/response/apiError.response.js";

export async function mtrApiKeyMiddleware(req, res, next) {
    try {
        const api = await req.header("x-api-key");
        if (!api) {
            return res.status(MTR_Status_Codes.UNAUTHORIZED).json(
                new apiError(MTR_Status_Codes.UNAUTHORIZED, "Unauthorized", "API key is required in 'x-api-key' header")
            );
        }

        // get api keys
        const index = api.split("_")[2]; // get last character as index
        const apiHash = await getApiKey(index);

        const isValid = await comparePassword(api, apiHash);

        if (!isValid) {
            return res.status(MTR_Status_Codes.FORBIDDEN).json(
                new apiError(MTR_Status_Codes.FORBIDDEN, "Forbidden", "Invalid API key provided. Incorrect or revoked.")
            );
        }
        next();
    } catch (error) {
        console.error("Error in mtrApiKey middleware:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error in API Key Middleware"
        });
    }
}