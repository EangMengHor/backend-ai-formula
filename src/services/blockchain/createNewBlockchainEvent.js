import crypto from 'crypto';
import envVariables from '../../config/envConfig.js';
import axios from 'axios';
import { getEventById } from './getEventById.js';
import { getBlockchainToken } from './getToken.js';
import https from 'https';
import { blockchainWriteLimiter } from './rateLimiter.js';

const httpsAgent = new https.Agent({
    rejectUnauthorized: false,
});
export async function createNewBlockchainEvent({
    scenarioId,
    agentId,
    agentRole,
    eventType,
    priorHash,
    decisionString,
    dbId
}) {
    try {
        if (!decisionString || typeof decisionString !== "string") {
            throw new Error("decisionString must be a valid string");
        }

        const rawKey = envVariables.BLOCKCHAIN_PRIVATE_KEY;

        if (!rawKey) {
            throw new Error("Missing BLOCKCHAIN_PRIVATE_KEY");
        }

        // DigitalOcean (and most CI/CD env vars) store PEM newlines as literal \n —
        // replace them with real newlines so OpenSSL can parse the key correctly.
        const privateKeyPem = rawKey.replace(/\\n/g, "\n");
        const privateKey = crypto.createPrivateKey({ key: privateKeyPem, format: "pem" });

        const signature = crypto
            .sign(
                null, // Ed25519 ignores digest
                Buffer.from(decisionString, "utf8"),
                privateKey
            )
            .toString("base64");

        const eventData = {
            "scenario_id": scenarioId,
            "agent_id": agentId,
            "agent_role": agentRole,
            "event_type": eventType,
            "timestamp_utc": new Date().toISOString(),
            "schema_version": "1.0",
            "hash_algorithm": "sha256",
            "signature": signature,
            "prior_hash": priorHash || "",
            "extra_metadata": {
                "i": dbId
            }
        };

        console.log("Event data to store:", eventData);
        const token = await getBlockchainToken();
        console.log("Using blockchain token:", token);
        const storeEvent = await blockchainWriteLimiter.schedule(() =>
            axios.post(
                `${envVariables.BLOCKCHAIN_URL}/api/v1/events`,
                eventData,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    },
                    httpsAgent
                }
            )
        );
        console.log("Store event response:", storeEvent.data);
        const getEvent = await getEventById(storeEvent.data.event_id);
        console.log("Retrieved event after storing:", getEvent);
        return getEvent;

    } catch (error) {
        console.error('Error creating new blockchain event:', error);
        throw new Error('Failed to create new blockchain event');
    }
}