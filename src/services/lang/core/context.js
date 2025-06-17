
/* 

1. file data
2. attached workflow
3. ARcs knowledge base
4. chat memory
5. attached internal knowledge
6. user context 


*/

import { defaultKnowledge } from "../../../../defaultKnowledge/default1.js";
import { trimMessages } from "../../../chatHistoryTokenLimiter.js";
import { longMemoryToken, shortMemoryToken } from "../../../constants.js";
import { noPersonaInsideSuperiorPersonaError } from "../../../content/error.js";
import { getRedisData, setRedisData } from "../../../db/redis.js";
import { getChatData } from "../../../db/services/getChatData.js";
import { getFileOfChat } from "../../../db/services/getFilesOfChat.js";
import { getPersonalKnowledgeCollection } from "../../../db/services/personalKnowledge/collection/getPersonalKnowledgeCollection.db.js";
import { getWorkflowById } from "../../../db/services/userSavedWorkflow/getWorkflowById.db.js";
import { checkUserExploitationModule } from "../../checkUserExploitationModule.js";
import { exploitationLoggingModule } from "../../exploitationLoggingModule.js";
import FileUploadKnowledgeModule from "../../fileUploadKnowledge/getFileUploadKnowledgeModule.js";
import { knowledgeModule } from "../../knowledge/knowledgeModule.js";
import { chatMemoryDataPrefix, knowledgeDataPrefix } from "../chat/SYSTEM_PROMPT.js";
import { inputGuardrail } from "../guardrails/inputGuardrails.js";
import { validatorAgent } from "../validatorAgent.js";
import { errorMsg } from "./content.js";

/**
 * Represents the context for a user, including their socket connection and session information.
 *
 * @class userContext
 * @param {Object} params - The parameters for initializing the user context.
 * @param {string} params.userId - The unique identifier for the user. (Required)
 * @param {Object} params.socket - The user's socket connection. (Required)
 * @param {string} [params.sessionId=null] - The session ID associated with the user. (Optional)
 *
 * @throws {Error} Throws an error if userId or socket is not provided.
 *
 * @method compileUserContext
 * Compiles the user's chat context. (Currently incomplete/placeholder)
 *
 * @method getUserChatContext
 * @async
 * Retrieves and processes the user's chat history, returning both short and long memory versions.
 * @returns {Promise<Object>} An object containing processed short and long chat histories.
 */


// constants


export class userContext {
    constructor({
        userId = null,
        socket = null,
        sessionId = null,
        collectionIds = [],
        prompt = "",
        workflowId = -1, // Default to -1 if not provided
        isAdmin = false
    }) {

        if (!userId || !socket) {
            throw new Error("userId and socket are required parameters");
        }
        // init
        this.userId = userId;
        this.socket = socket;
        this.sessionId = sessionId || null; // Optional session ID
        this.collectionIds = collectionIds;
        this.prompt = prompt;
        this.workflowId = workflowId; // Workflow ID, default to -1 if not provided
        this.isAdmin = isAdmin; // Admin status, default to false if not provided


        // processing states-this states will be filled by wrapped function
        this.citations = [];
        this.gatheredResponse = ""
        this.cot = "";
        /*      
        ==================User Context Data========================
        */

        // file data
        this.fileDataNamespace = "";
        this.isFileData = false;

        // user context
        this.processedChatHistory = "no chat memory , continue without chat memory";
        this.longerProcessedChatHistory = "no chat memory , continue without chat memory";

        // personal knowledge data
        this.personalKnowledgeData = "no personal knowledge data, continue without personal knowledge data";

        // workflow data
        this.workflowData = "no workflow data, continue without workflow data";

        // knowledge data
        this.knowledgeData = "no knowledge data, continue without knowledge data";
    }



    wrapUserContext(fn) {
        // Returns a function that, when called, passes the userContext instance and any arguments to fn
        return (...args) => {
            return fn(this, ...args);
        };
    }

    async compileUserContext() {
        /* ---------- helper to time one async function ---------- */
        const timeIt = async (label, fn) => {
            const t0 = Date.now();          // start timestamp (ms)
            const result = await fn();      // run the async function
            console.log(`${label.padEnd(20)} ${Date.now() - t0} ms`);
            return result;
        };

        /* ---------- overall timer ---------- */
        const overallStart = Date.now();

        const [
            chatMemory,
            fileData,
            personalKnowledgeData,
            _,
            workflowData,
            __,
        ] = await Promise.all([
            timeIt('chatContext', () => this.getUserChatContext()),
            timeIt('fileData', () => this.getFileData()),
            timeIt('personalKnowledge', () => this.getUserInternalKnowledge()),
            timeIt('knowledge', () => this.getKnowledge()),
            timeIt('workflowData', () => this.getWorkflowData()),
            timeIt('inputGuardrail', () => this.inputGuardrail()),
        ]);

        console.log(``);

        console.log("chatMemory", chatMemory);
        console.log("fileData", fileData);
        console.log("personalKnowledgeData", personalKnowledgeData);
        console.log("workflowData", workflowData);
        console.log("all .this", {
            userId: this.userId,
            sessionId: this.sessionId,
            collectionIds: this.collectionIds,
            prompt: this.prompt,
            workflowId: this.workflowId,
            processedChatHistory: this.processedChatHistory,
            longerProcessedChatHistory: this.longerProcessedChatHistory,
            isFileData: this.isFileData,
            fileDataNamespace: this.fileDataNamespace,
            personalKnowledgeData: this.personalKnowledgeData,
            knowledgeData: this.knowledgeData,
            workflowData: this.workflowData,
        }, `compileUserContext total ${Date.now() - overallStart} ms`)

        return {
            processedChatHistory: this.processedChatHistory,
            longerProcessedChatHistory: this.longerProcessedChatHistory,
            isFileData: this.isFileData,
            fileDataNamespace: this.fileDataNamespace,
            personalKnowledgeData: this.personalKnowledgeData,
            knowledgeData: this.knowledgeData,
            workflowData: this.workflowData
        }
    }


    //  get the short and long chat history using sessionId
    async getUserChatContext() {
        try {
            const data = await getChatData(this.sessionId);

            // get all the chat history data.
            const chatHistory = data.map((item) => ({
                type: item.message.type,
                message: item.message.content,
            }));

            //   const shrinkedChatHistory = await trimMessages(chatHistory, 60000);
            const [shrinkedChatHistory, longShrinkedChatHistory] = await Promise.all([
                trimMessages(chatHistory, shortMemoryToken),
                trimMessages(chatHistory, longMemoryToken),
            ]);


            const shortProcessedChatHistory = shrinkedChatHistory
                .map((curr) =>
                    `<Conversation> role: ${JSON.stringify(curr?.type || " ")} <Response> ${JSON.stringify(curr?.message || " ")}<End> <Index> ${JSON.stringify(curr?.chatNum || -1)}</index><Conversation> `
                )
                .join("");

            const longProcessedChatHistory = longShrinkedChatHistory
                .map((curr) =>
                    ` <Conversation> role: ${JSON.stringify(curr?.type || " ")} <Response> ${JSON.stringify(curr?.message || " ")}<End> <Index> ${JSON.stringify(curr?.chatNum || -1)}</index><Conversation> `
                )
                .join("");

            console.log("shortProcessedChatHistory", shortProcessedChatHistory);
            console.log("longProcessedChatHistory", longProcessedChatHistory);
            this.processedChatHistory = shortProcessedChatHistory;
            this.longerProcessedChatHistory = longProcessedChatHistory;
            return {
                processedChatHistory: chatMemoryDataPrefix + shortProcessedChatHistory,
                longerProcessedChatHistory: chatMemoryDataPrefix + longProcessedChatHistory
            }
        } catch (error) {
            this.errorEvent(errorMsg + "Can't Access Chat History : " + error, false);
            return {
                processedChatHistory: "no chat memory , continue without chat memory",
                longerProcessedChatHistory: "no chat memory , continue without chat memory",
            };
        }
    }

    // get the file data from sessionId
    async getFileData() {
        try {
            const fileDataOfUser = await getFileOfChat(this.sessionId);
            if (fileDataOfUser) {
                this.isFileData = true;
                this.fileDataNamespace = fileDataOfUser.namespace || "";
                console.log("file data namespace", this.fileDataNamespace);
            }
            return {
                isFileData: this.isFileData,
                fileDataNamespace: this.fileDataNamespace,
            }
        } catch (error) {

            this.errorEvent(errorMsg + "Can't Access File Data : " + error, false)
            return {
                isFileData: false,
                fileDataNamespace: "",
            }
        }
    }

    // get the user internal knowledge using collectionIds 
    async getUserInternalKnowledge() {
        try {

            const collectionIds = this.collectionIds;
            if (Array.isArray(collectionIds) && collectionIds.length > 0) {
                let collectionName = []
                collectionName = await getPersonalKnowledgeCollection(collectionIds)
                console.log("collectionName", collectionName);
                let redisPersonalKnowledgeKey = `userPersonalKnowledge:${this.userId}`;
                let cachedPersonalKnowledge = await getRedisData(redisPersonalKnowledgeKey);
                if (cachedPersonalKnowledge) {
                    const isValid = await validatorAgent({
                        userQuery: this.prompt || "",
                        knowledgeGraph: JSON.stringify(cachedPersonalKnowledge) || "",
                        chatContext: this.processedChatHistory || "",
                    });
                    console.log("personal knowledge validation result:", isValid);
                    if (isValid) {
                        this.personalKnowledgeData = cachedPersonalKnowledge;
                        return cachedPersonalKnowledge;
                    }
                }

                const personalKnowledgeDataPromise = collectionIds.map(async (collectionId, index) => {
                    console.log("Processing collection ID:", collectionId, "with", collectionId, "VDB");
                    const fileModule = new FileUploadKnowledgeModule(String(collectionId));
                    await fileModule.init();
                    const collection = collectionName[index];
                    const data = await fileModule.fileKnowledge();
                    return {
                        knowledgeGraphStr: data.knowledgeGraphStr || "",
                        vectorData: `Knowledge Block Name is <${collection}>` + data.vectorData || "" + `Knowledge Block <${collection} /> End `
                    };
                });

                console.log("gathering knowledge for", collectionIds, "collection ids");

                const data = await Promise.all(personalKnowledgeDataPromise);
                await setRedisData({
                    key: redisPersonalKnowledgeKey,
                    value: JSON.stringify(data),
                    expiryInSeconds: 60 * 60 * 24, // 24 hours
                });
                console.log("personal knowledge data q213", data);
                // Always assign to personalKnowledgeData
                this.personalKnowledgeData = data || " ";
                return data;
            }
            this.personalKnowledgeData = "no personal knowledge data, continue without personal knowledge data";
            return {
                personalKnowledgeData: "no personal knowledge data, continue without personal knowledge data",
            };
        } catch (error) {

            this.errorEvent(errorMsg + "Can't Access Personal Knowledge Data : " + error, false);
            return {
                personalKnowledgeData: "no personal knowledge data, continue without personal knowledge data",
            };

        }
    }

    // get user knowledge using sessionID 
    async getKnowledge() {
        try {
            this.socket.emitLoadingStatus("Analyzing ARX Knowledge");
            await setRedisData({
                key: `KnowledgeGraph-${this.sessionId}`,
                value: defaultKnowledge,
                expiryInSeconds: 60 * 60 * 24, // 1 day
            })
            this.knowledgeData = await knowledgeModule(
                this.sessionId,
                this.prompt,
                this.processedChatHistory,
                this.socket
            );
            return knowledgeDataPrefix + JSON.stringify(this.knowledgeData) || "no knowledge data, continue without knowledge data";
        } catch (error) {
            this.errorEvent(errorMsg + "Can't Access Knowledge Data : " + error, false);
            return {
                knowledgeData: "no knowledge data, continue without knowledge data",
            };
        }
    }

    // get the workflow data using workflowId
    async getWorkflowData() {
        const workflowId = this.workflowId;
        if (workflowId && workflowId !== -1) {
            this.socket.emitLoadingStatus("Analyzing Selected Workflow");
            const cachedWorkflow = await getRedisData(`workflow:${workflowId}`);
            if (cachedWorkflow) {
                console.log("cached workflow", cachedWorkflow);
                this.workflowData = cachedWorkflow;
            } else {
                const workflowRes = await getWorkflowById(workflowId);
                if (!workflowRes) {
                    throw new Error(noPersonaInsideSuperiorPersonaError);
                }
                this.workflowData = workflowRes;
                console.log("workflow data", this.workflowData);
                await setRedisData({
                    key: `workflow:${workflowId}`,
                    value: workflowRes,
                    expiryInSeconds: 60 * 60 * 24, //  days
                });
            }
            return this.workflowData;
        }

        return this.workflowData;
    }

    // input guardrail
    async inputGuardrail() {
        if (!this.isAdmin) {
            try {
                const exploitationCheck = await checkUserExploitationModule(
                    this.userId,
                    this.sessionId,
                );
                console.log(exploitationCheck, "is here");
                if (exploitationCheck.isUserExploited) {
                    // error
                    this.errorEvent(errorMsg + "Can't Access Knowledge Database ", false);

                    this.socket.exploitationFlag(true, exploitationCheck.isChatSessionExploiting);
                    this.socket.emitFinish();

                    return;
                } else if (exploitationCheck.isChatSessionExploiting || false) {
                    // error
                    this.errorEvent(errorMsg + "We Have Detected Exploitation From This Chat Session ,You Can't Use This Chat Session And Create New Chat Session !", false);

                    this.socket.exploitationFlag(false, true);
                    this.socket.emitFinish();

                    return;
                }

                this.socket.emitLoadingStatus("Verifying knowledge access authority");

                const isExploiting = await inputGuardrail(this.prompt, this.longerProcessedChatHistory);

                console.log(isExploiting, "is exploiting or not");

                if (isExploiting) {
                    this.errorEvent(errorMsg + "Your Input is not valid,Maybe exploitation and abuse detected, If system detects this many time then it can block your chat session and ARX platform access !!", false);

                    this.socket.emitFinish();
                    await exploitationLoggingModule(
                        this.prompt,
                        "INPUT",
                        this.userId,
                        this.sessionId,
                        "None",
                        "Input Guardrail Detected Exploitation or Abuse"
                    );
                    return;
                }
            } catch (error) {
                this.errorEvent(errorMsg + "Input Guardrail Error : " + error, false);
            }
        }
    }

    async errorEvent(error, isBreakage = false) {
        this.socket.emit("error", {
            message: Object.hasOwn(error, "message") ? error.message : (typeof error === "string" ? error : "Unknown error"),
            isBreakage: isBreakage,
        })
    }
}



// // Example usage:
// const obj = new userContext({
//     userId: "123",
//     socket: {/* socket object */ },
//     sessionId: "abc",
//     collectionIds: [1, 2],
//     prompt: "hello",
//     workflowId: 5,
//     isAdmin: false
// });

// // Define a function that needs access to user context
// function myFunc(ctx, state) {
//     // ctx is the userContext instance
//     console.log("User ID:", ctx.userId);
//     console.log("Prompt:", ctx.prompt);
//     console.log("Workflow Data:", ctx.workflowData);
//     console.log("State passed in:", state);
//     // ...do something with ctx and state...
//     return { userId: ctx.userId, state };
// }

// // Wrap the function
// const wrappedFn = obj.wrapUserContext(myFunc);

// // Call the wrapped function with your state
// const result = wrappedFn({ data: "da" });
// // result will be: { userId: "123", state: { data: "da" } }