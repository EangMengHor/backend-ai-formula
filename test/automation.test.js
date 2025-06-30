
import { vectorStoreScrapperFC } from "../src/services/rest/controller/personalKnowledge/vectorStoreScrapperFC.js";

console.log(await vectorStoreScrapperFC({
    jobId: 71,
    collectionId: 49,
    query: "hedge fund investment strategies",
    numOfUrl: 500,
}));