import { chatThreadChatName } from "../src/db/services/search/chatThreadChatNames.js";
import { chatThreadChats } from "../src/db/services/search/chatThreadChats.js";

console.log(await chatThreadChats("63d71cbe-c9b3-4c39-b9da-a2a91ad94e05", "tesla"))

// wait
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
sleep(100000)