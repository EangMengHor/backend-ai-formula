import Redis from "ioredis";
import { textAda002 } from "../src/constants.js";
import { getPersonalKnowledgeInfo } from "../src/db/services/personalKnowledge/getPersonalKnowledgeInfo.db.js";
import { getVectorStoreCitation, } from "../src/db/services/personalKnowledge/getVectorStoreCitation.js";
import { getVectorStoreFile } from "../src/db/services/personalKnowledge/getVectorStoreFiles.js";
import { getVectorStoreJob } from "../src/db/services/personalKnowledge/getVectorStoreJob.js";
import { queryPinecone } from "../src/services/pineconeStore.js";
import { storeUrlScraper } from "../src/db/services/urlScraper/storeUrlScraper.js";
import { getUrlScraperDb } from "../src/db/services/urlScraper/getUrlScraped.js";
import { pollVectorStoreScrapperStatus } from "../src/db/services/personalKnowledge/pollVectorStoreScrapperStatus.js";
import { getVectorStoreById } from "../src/db/services/personalKnowledge/getVectorStoreById.db.js";
import { storeMessageBatch } from "../src/db/services/voiceToVoice/storeMessageBatch.js";
import { embeddingAda2 } from "../src/services/lang/llmModels.js";

// console.log(await getPersonalKnowledgeInfo(43))



// console.log(await getVectorStoreFile(43))

// console.log(await getVectorStoreCitation(19))

// console.log(await getVectorStoreJob(53))


// console.log()


// console.log((await getUrlScraperDb(18)).length)

// console.log(await getUrlScraperDb(7))

// console.log(await pollVectorStoreScrapperStatus(71))
// console.log(await getVectorStoreById(91))
const data = await queryPinecone("mark", 40, {
    embeddingModel: embeddingAda2,
    indexName: "ai-formula-session-001",
    namespace: "osint-osint-a8be8980-c5d7-4cb9-bc5f-bb4725399a62" || "",
})

console.log(data)