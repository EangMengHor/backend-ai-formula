import { comparePassword } from "../db/services/auth/becrypt.js";
import { getApiKey } from "../db/services/MTR/apiKey/getApiKey.js";
import { incrementApiCall } from "../db/services/MTR/apiKey/incrementApiCall.js";
import { MTR_Status_Codes } from "../services/mtrStatusCode.js";
import { apiError } from "../services/rest/response/apiError.response.js";
function isTaxlensDomain(str) {
    if (!str) return false;

    try {
        // Normalise the string to a URL (adds scheme if missing)
        const parsed = str.startsWith('http') ? new URL(str) : new URL('https://' + str);
        const hostname = parsed.hostname.toLowerCase();

        // Split into labels and reverse for suffix check
        const labels = hostname.split('.').reverse();

        // Must end with ".taxlens.ai"  OR be exactly "taxlens.ai"
        const endsWithTaxlens = labels[0] === 'ai' && labels[1] === 'taxlens';
        const isExact = hostname === 'taxlens.ai' ;

        return endsWithTaxlens || isExact;
    } catch (e) {
        // Invalid URL → definitely not a taxlens domain
        return false;
    }
}
export async function mtrApiKeyMiddleware(req, res, next) {
    try {
        const origin = req.get('origin') || '';
        const referer = req.get('referer') || '';
        const host = req.headers.host || '';   // req.hostname is just the host part without port

        console.log(
            'MTR API Key Middleware - Origin:',
            origin,
            'Referer:',
            referer,
            'Host:',
            host
        );

        // Check each possible source
        const fromOrigin = isTaxlensDomain(origin);
        const fromReferer = isTaxlensDomain(referer);
        const fromHost = isTaxlensDomain(host);

        const isInternalClient = fromOrigin || fromReferer || fromHost;

        if (isInternalClient) {
            console.log('Bypass API key check for internal taxlens.ai client');
            return next();
        }
        console.log('External client detected');
        // otherwise enforce API key
        const api = await req.header("x-api-key");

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
        const apiHash = await getApiKey(index);

        const isValid = await comparePassword(api, apiHash);

        if (!isValid) {
            return res.status(MTR_Status_Codes.FORBIDDEN).json(
                new apiError(
                    MTR_Status_Codes.FORBIDDEN,
                    "Forbidden",
                    "Invalid API key provided. Incorrect or revoked."
                )
            );
        }
        incrementApiCall(req.header("x-api-key"))
        next();
    } catch (error) {
        console.error("Error in mtrApiKey middleware:", error);
        return res.status(500).json({
            success: false,
            message: "Internal Server Error in API Key Middleware"
        });
    }
}
