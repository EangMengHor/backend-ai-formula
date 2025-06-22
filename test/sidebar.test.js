import { getChatSessionData } from "../src/db/services/exploitationStore/getChatSessionData.js";
import { getChatData } from "../src/db/services/getChatData.js";
import { deleteChatThread } from "../src/db/services/sidebar/deleteChatThread.js";
import { dbDeleteChatThreadChats } from "../src/db/services/sidebar/deleteChatThreadChats.js";
import { deleteChatThreadFileNamespace } from "../src/db/services/sidebar/deleteChatThreadFileNamespace.js";
import { deleteChatThreadFiles } from "../src/db/services/sidebar/deleteChatThreadFiles.js";
import { dbDeleteSessionKnowledge } from "../src/db/services/sidebar/deleteSessionKnowledge.js";
import { renameChatThread } from "../src/db/services/sidebar/renameChatThread.js";
import { deletePineconeDocument } from "../src/services/pineconeStore.js";


// console.log(await getChatSessionData("a8ebb6b7-3bc8-4145-baf8-3c1088a45945"));
const sessionId = "ba36f137-106d-43ea-8d67-fa8dc050af06";
console.log(await deleteChatThread(sessionId))
console.log(await dbDeleteChatThreadChats(sessionId))
console.log(await dbDeleteSessionKnowledge(sessionId))
console.log(await deleteChatThreadFileNamespace(sessionId))
console.log(await deleteChatThreadFiles(sessionId))
console.log(await deletePineconeDocument("vnhoh8yjec"))