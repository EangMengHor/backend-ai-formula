import { REDIS_FOLDER } from "../../config/constants.js";
import envVariables from "../../config/envConfig.js";
import Redis from "ioredis";

let redis;

export function initializeRedis() {
    if (redis) {
        console.log("Redis is already initialized. Reusing the existing instance.");
        return redis;
    }

    redis = new Redis(envVariables.REDIS_CONNECTION_STRING);

    redis.on("connect", () => {
        console.log("Connected to Redis");
    });

    redis.on("error", (err) => {
        console.error(
            "Redis connection error:",
            err,
            envVariables.REDIS_CONNECTION_STRING
        );
    });

    return redis;
}

function formatKey(key) {
    return `${REDIS_FOLDER}:${key}`;
}

export async function setRedisData({ key, value, expiryInSeconds = null }) {
    if (!redis) {
        initializeRedis();
    }

    const formattedKey = formatKey(key);

    if (expiryInSeconds) {
        return await redis.set(
            formattedKey,
            JSON.stringify(value),
            "EX",
            expiryInSeconds
        );
    } else {
        return redis.set(formattedKey, JSON.stringify(value));
    }
}

export async function getRedisData(key) {
    if (!redis) {
        initializeRedis();
    }

    const formattedKey = formatKey(key);
    const data = await redis.get(formattedKey);

    if (!data) return null;

    try {
        return JSON.parse(data); // Attempt to parse JSON data
    } catch (error) {
        console.warn(
            "Failed to parse data as JSON. Returning raw string:",
            data,
            error
        );
        return data; // Return the raw string if parsing fails
    }
}

export async function deleteRedisData(key) {
    if (!redis) {
        initializeRedis();
    }

    const formattedKey = formatKey(key);
    return redis.del(formattedKey);
}

export async function appendRedisData({
    key,
    value,
    expiryInSeconds = 60 * 1000         // ← probably what you meant
}) {
    if (!redis) initializeRedis();

    const formattedKey = formatKey(key);

    // Atomically add one JSON-encoded element to the tail of the list
    await redis.rpush(formattedKey, JSON.stringify(value));

    // Refresh the TTL each time you touch the key
    await redis.expire(formattedKey, expiryInSeconds);
}
export async function getRedisStream({
    key,
    start = 0,
    end = -1,
}) {
    if (!redis) initializeRedis();

    const formattedKey = formatKey(key);
    const raw = await redis.lrange(formattedKey, start, end);
    return raw.map((s) => JSON.parse(s));
}

/**
 * Convenience: get only the most-recent chunk.
 */
export async function getLatestRedisStreamChunk(key) {
    if (!redis) initializeRedis();

    const formattedKey = formatKey(key);
    const raw = await redis.lindex(formattedKey, -1);
    return raw ? JSON.parse(raw) : null;
}