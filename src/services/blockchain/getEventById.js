// example
// {
//     "status": "success",
//     "event": {
//         "event_id": "971220ab-ea2f-418c-8b25-5facefe3a9ab",
//         "event_hash": "623cf9132535795526bd8447be102237b4c6d30f6a50257d77d7f0dffc852aee",
//         "prior_hash": "",
//         "scenario_id": "f3f3f852-e6e1-47a0-b923-d18b085f8e37",
//         "agent_id": "test-agent-2",
//         "agent_role": "user",
//         "event_type": "audit_log_economics",
//         "timestamp_utc": "2026-02-14T12:00:00Z",
//         "schema_version": "1.0",
//         "hash_algorithm": "sha256",
//         "signature": "MEUCIAfRDpjZzO88EmRcchkMcJEXl9hzqyQMlGI9d0loAAqlAiEA3f3FP9uvklLTLupRPqrcSso4V6ZVgyZmieqCHwH6PN8=",
//         "canonical_url": "",
//         "compliance_overlay": {},
//         "provenance_appendix": {},
//         "extra_metadata": {}
//     }
// }

import axios from "axios";
import { getBlockchainToken } from "./getToken.js";
import https from 'https';
import { blockchainReadLimiter } from "./rateLimiter.js";
export async function getEventById(eventId) {
    try {
        const httpsAgent = new https.Agent({
            rejectUnauthorized: false,
        });
        const token = await getBlockchainToken();

        const response = await blockchainReadLimiter.schedule(() =>
            axios.get(`${process.env.BLOCKCHAIN_URL}/api/v1/events/${eventId}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                httpsAgent
            })
        );
        if (response.data.status !== "success") {
            throw new Error(`API responded with status: ${response.data.status}`);
        }
        return response.data?.event || {};
    } catch (error) {
        console.error('Error getting event by ID:', error);
        throw new Error('Failed to get event by ID');
    }
}