import { comparePassword } from "../../db/services/auth/becrypt.js";
import { getApiKey } from "../../db/services/MTR/apiKey/getApiKey.js";
import { incrementApiCall } from "../../db/services/MTR/apiKey/incrementApiCall.js";
import { logApiUsage } from "../../db/services/MTR/developerApi/logApiUsage.js";
import { getDevUserCredits } from "../../db/services/mtrDevDashboard/getDevUserCredits.js";
import { MTR_Status_Codes } from "../../services/mtrStatusCode.js";
import logApiActivity from "../../controllers/mtr/logAndMoniter/logApiActivity.js";
import developerApiUsageMonitoring from "../../controllers/mtr/logAndMoniter/logApiUsage.js";
import { apiError } from "../../services/rest/response/apiError.response.js";

export const PAID_APIS = {
    "/activateAmendment": 3,
    "/calculate-tax-projection": 5,
    "/mtr-chatbot": 1,
    "/find-amendment": 3,
    "/organize-file": 2
};

function isTaxlensDomain(str) {
    if (!str) return false;

    try {
        const parsed = str.startsWith('http') ? new URL(str) : new URL('https://' + str);
        const hostname = parsed.hostname.toLowerCase();
        const labels = hostname.split('.').reverse();

        // taxlens.ai and *.taxlens.ai
        const isTaxlens = 
            labels[0] === 'ai' && 
            labels[1] === 'taxlens';

        // manus.computer and *.manus.computer
        const isManus = 
            labels[0] === 'computer' && 
            labels[1] === 'manus';

        // exact match taxlens.ai (already covered above, but kept for clarity)
        const isExactTaxlens = hostname === 'taxlens.ai';

        return isTaxlens || isManus || isExactTaxlens;
    } catch (e) {
        return false;
    }
}
export async function mtrApiKeyMiddleware(req, res, next) {
    try {
        const origin = req.get('origin') || '';
        const referer = req.get('referer') || '';
        const host = req.headers.host || '';

        console.log(
            'MTR API Key Middleware - Origin:',
            origin,
            'Referer:',
            referer,
            'Host:',
            host
        );

        const fromOrigin = isTaxlensDomain(origin);
        const fromReferer = isTaxlensDomain(referer);
        const fromHost = isTaxlensDomain(host);
        const api = await req.header("x-api-key");
        const isInternalClient = fromOrigin || fromReferer || fromHost;

        if (process.env.NODE_ENV === 'development' ? true : isInternalClient) {
            req.isInternalClient = true;
            console.log('Bypass API key check for internal taxlens.ai client');
            return next();
        }

        console.log('External client detected');

        if (!api) {
            return res.status(MTR_Status_Codes.UNAUTHORIZED).json(
                new apiError(
                    MTR_Status_Codes.UNAUTHORIZED,
                    "Unauthorized",
                    "API key is required in 'x-api-key' header"
                )
            );
        }
        const index = api.split("_")[api.split("_").length - 1];
        console.log("Extracted API key index:", index);
        const apiMetadata = await getApiKey(index);
        if (!apiMetadata) {
            return res.status(MTR_Status_Codes.FORBIDDEN).json(
                new apiError(
                    MTR_Status_Codes.FORBIDDEN,
                    "Forbidden",
                    "Invalid API key provided. Not found or revoked."
                )
            );
        }
        console.log("Fetched API key hash for index:", index, apiMetadata);

        const isValid = await comparePassword(api, apiMetadata.api_key);
        if (!isValid) {
            return res.status(MTR_Status_Codes.FORBIDDEN).json(
                new apiError(
                    MTR_Status_Codes.FORBIDDEN,
                    "Forbidden",
                    "Invalid API key provided. Incorrect or revoked."
                )
            );
        }

        incrementApiCall(req.header("x-api-key"));

        const cleanEndpoint = req.path.replace("/api/mtr", "");
        const keyId = api.split("_")[api.split("_").length - 1];

        req.developerMetadata = {
            developerId: apiMetadata.userId,
            apiKeyId: keyId,
            creditsUsed: PAID_APIS[cleanEndpoint],
            cleanedEndpoint: cleanEndpoint
        };
        console.log("Developer metadata attached to request:", req.developerMetadata);
        if (PAID_APIS[cleanEndpoint]) {
            console.log("Paid API detected:", req.isInternalClient, req.developerMetadata);

            const credits = await getDevUserCredits(apiMetadata.userId);
            console.log("Developer credit balance:", credits);
            if (credits < PAID_APIS[cleanEndpoint]) {
                console.log("Insufficient credits for developer:", apiMetadata.userId);
                return res.status(MTR_Status_Codes.PAYMENT_REQUIRED).json(
                    new apiError(
                        MTR_Status_Codes.PAYMENT_REQUIRED,
                        "Payment Required",
                        "Insufficient credits to access this API endpoint. Please purchase more credits. required:" + PAID_APIS[cleanEndpoint] + " available:" + credits
                    )
                );
                // if (!req.isInternalClient) {
                //     developerApiUsageMonitoring({
                //         developerId: req.developerMetadata?.developerId,
                //         apiKeyId: req.developerMetadata?.apiKeyId,
                //         creditToDeduct: req.developerMetadata?.creditsUsed,
                //         apiEndpoint: req.developerMetadata?.cleanedEndpoint
                //     });
                // }
            }
        } else {
            developerApiUsageMonitoring({
                developerId: req.developerMetadata?.developerId,
                apiKeyId: req.developerMetadata?.apiKeyId,
                creditToDeduct: 0,
                apiEndpoint: req.developerMetadata?.cleanedEndpoint
            });
        }

        next();
    } catch (error) {
        console.error("Error in mtrApiKey middleware:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error in API Key Middleware" + (error?.message || "")
        });
    }
}