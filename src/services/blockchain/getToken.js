import axios from "axios";
import https from "https";
import envVariables from "../../config/envConfig.js";
import { blockchainReadLimiter } from "./rateLimiter.js";

let token = null;
let tokenGenerationDatetime = null;

const httpsAgent = new https.Agent({
    rejectUnauthorized: false,
});

export async function getBlockchainToken() {
    try {
        const apiKey = envVariables.BLOCKCHAIN_API_KEY;

        if (!token || (Date.now() - tokenGenerationDatetime) > 14 * 1000 * 60) {
            const response = await blockchainReadLimiter.schedule(() =>
                axios.post(
                    `${envVariables.BLOCKCHAIN_URL}/auth/token`,
                    {
                        api_key: apiKey
                    },
                    {
                        httpsAgent
                    }
                )
            );

            token = response.data.access_token;
            tokenGenerationDatetime = Date.now();
        }

        return token;
    } catch (error) {
        console.error('Error getting blockchain token:', {
            message: error.message,
            code: error.code,
            responseData: error.response?.data,
        });
        throw new Error('Failed to get blockchain token');
    }
}