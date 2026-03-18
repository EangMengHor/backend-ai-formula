import axios from "axios";
import { getBlockchainToken } from "./getToken.js";
import { blockchainReadLimiter } from "./rateLimiter.js";
import https from 'https';

const httpsAgent = new https.Agent({
    rejectUnauthorized: false,
});
export async function getEventByScenarioId(scenarioId) {
    try {
        const token = await getBlockchainToken();

        const response = await blockchainReadLimiter.schedule(() =>
            axios.get(`${process.env.BLOCKCHAIN_URL}/api/v1/chain/${scenarioId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                httpsAgent
            })
        );

        if (response.data.status !== "success") {
            throw new Error(`API responded with status: ${response.data.status}`);
        }

        return response.data?.chain || [];
    } catch (error) {
        console.error('Error getting events by scenario ID:', error);
        throw new Error('Failed to get events by scenario ID');
    }
}