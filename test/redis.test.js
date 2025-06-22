import { appendRedisData, getRedisData, getRedisStream } from "../src/db/redis.js";


async function redisTest() {

    console.log(await appendRedisData({
        key: "testKey",
        value: { name: "testValue", timestamp: Date.now() }
        , expiryInSeconds: 60 * 60 // 1 hour
    }))

    console.log(await appendRedisData({
        key: "testKey",
        value: { name: "testValue2", timestamp: Date.now() }
        , expiryInSeconds: 60 * 60 // 1 hour
    }))

    console.log(await getRedisData("testKey"));
}


(async () => {
    let sessionId = "ded76fa1-e271-415c-8126-a9c8cf51106c";
    let gatheredResponse = ""
    // Matches the list you saw in the GUI: backend:replyMessage:…
    const chunks = await getRedisStream({
        key: `replyMessage:${sessionId}`,
    });


    chunks.forEach((chunk) => {
        console.log("Chunk:", chunk, chunk.content, typeof chunk);
        gatheredResponse += chunk.object.content;
    });
    console.log("Chunks:", gatheredResponse);
})();
