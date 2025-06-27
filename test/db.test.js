import Redis from "ioredis";
import { textAda002 } from "../src/constants.js";
import { getPersonalKnowledgeInfo } from "../src/db/services/personalKnowledge/getPersonalKnowledgeInfo.db.js";
import { getVectorStoreCitation, } from "../src/db/services/personalKnowledge/getVectorStoreCitation.js";
import { getVectorStoreFile } from "../src/db/services/personalKnowledge/getVectorStoreFiles.js";
import { getVectorStoreJob } from "../src/db/services/personalKnowledge/getVectorStoreJob.js";
import { queryPinecone } from "../src/services/pineconeStore.js";

// console.log(await getPersonalKnowledgeInfo(43))



// console.log(await getVectorStoreFile(43))

// console.log(await getVectorStoreCitation(19))

// console.log(await getVectorStoreJob(53))


// console.log()


// Use env variable or paste directly
const redisUrl = process.env.REDIS_CONNECTION_STRING || "rediss://default:AVNS_dWO3YogsEx0gsbAjTW3@redisbullmq-do-user-18273021-0.i.db.ondigitalocean.com:25061";

// Create Redis client
const redis = new Redis(redisUrl, {
    tls: {}, // Required for `rediss://` to enable secure connection (SSL)
    connectTimeout: 10000, // 10s timeout for connect test
});

// Test connection
redis.on("connect", () => {
    console.log("✅ Connected to Redis!");
});

redis.on("ready", () => {
    console.log("🔁 Redis is ready to use.");
});

redis.on("error", (err) => {
    console.error("❌ Redis connection error:", err);
});

redis.on("end", () => {
    console.log("🚫 Redis connection closed.");
});

// Optional: Try a simple SET/GET
(async () => {
    try {
        await redis.set("test-key", "hello");
        const val = await redis.get("test-key");
        console.log("🧪 Test value from Redis:", val);
        await redis.quit();
    } catch (err) {
        console.error("❌ Redis test failed:", err);
    }
})();
