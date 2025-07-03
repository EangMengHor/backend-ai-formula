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

// console.log(await getPersonalKnowledgeInfo(43))



// console.log(await getVectorStoreFile(43))

// console.log(await getVectorStoreCitation(19))

// console.log(await getVectorStoreJob(53))


// console.log()


// console.log((await getUrlScraperDb(18)).length)

// console.log(await getUrlScraperDb(7))

// console.log(await pollVectorStoreScrapperStatus(71))
// console.log(await getVectorStoreById(91))



console.log("Personal Knowledge Tool Output:", await personalKnowledgeTool(null, null));