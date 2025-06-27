import { getPersonalKnowledgeInfo } from "../src/db/services/personalKnowledge/getPersonalKnowledgeInfo.db.js";
import { getVectorStoreCitation, } from "../src/db/services/personalKnowledge/getVectorStoreCitation.js";
import { getVectorStoreFile } from "../src/db/services/personalKnowledge/getVectorStoreFiles.js";
import { getVectorStoreJob } from "../src/db/services/personalKnowledge/getVectorStoreJob.js";

// console.log(await getPersonalKnowledgeInfo(43))



// console.log(await getVectorStoreFile(43))

// console.log(await getVectorStoreCitation(19))

console.log(await getVectorStoreJob(53))