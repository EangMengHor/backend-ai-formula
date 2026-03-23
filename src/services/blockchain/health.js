import axios from "axios";
import envVariables from "../../config/envConfig.js";
import { blockchainReadLimiter } from "./rateLimiter.js";
export async function blockchainHeathCheck() {
    try {
        const response = await blockchainReadLimiter.schedule(() =>
            axios.get(`${envVariables.BLOCKCHAIN_URL}/health`, {
                timeout: 5000, // 5 seconds timeout
            })
        );

        if (response.data.status == "ok") {
            return { healthy: true };
        }
        else {
            return { healthy: false, error: "Blockchain health check failed" };
        }
    } catch (error) {

        console.error('Error checking blockchain health:', error);
        return { healthy: false, error: error.message };

    }
}