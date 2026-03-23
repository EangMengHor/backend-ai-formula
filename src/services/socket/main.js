// --- Rewritten SSEEmitter using Server-Sent Events instead of WebSocket ---

import FirecrawlApp from "@mendable/firecrawl-js";
import { appendRedisData, deleteRedisData, getRedisData, setRedisData } from "../../db/connections/redis.js";
import { fetchUrlsMetadata } from "../../utils/getMetadataOfUrl.js";
import { chatSchema } from "../../config/Schema.js";
// import { chat } from "../lang/chat/main.js";
import { chatCore } from "../lang/core/index.js";
import { nonAdminPromptEnhancer } from "../lang/nonAdminPromptEnhancer.js";
import { v4 as uuidv4 } from "uuid"; // Importing uuid for unique ID generation
import envVariables from "../../config/envConfig.js";

const setRedisReplyMessageKey = (sessionId) => `replyMessage:${sessionId}`;
class SSEEmitter {
    constructor(res, sessionId, isMtr) {
        this.res = res;
        this.queue = [];
        this.interval = null;
        this.isGenerating = false;
        this.fallbackInterval = null;
        this.isMtr = isMtr;
        this.lastEmitTime = Date.now();
        this.lastRealStatus = null;
        this.startEmitter();
        this.startFallbackMonitor();
        this.conversationId = null;
        this.sessionId = sessionId || null; // Use provided sessionId or null
        this.res.on("error", () => this.cleanUp());
    }

    async send(event, data) {
        if (this.res.writableEnded) return;
        const mtrAllowedEvents = [
            "finalResponse",
            "finish",
            "error",
            "ping",
        ]
        if (this.isMtr && !mtrAllowedEvents.includes(event)) {
            console.log(`Skipping event ${event} for MTR session`);
            return; // Skip non-allowed events for MTR sessions
        }
        let wrappedData;
        if (typeof data === "string") {
            wrappedData = {
                cid: this.conversationId,
                message: data
            };
        } else if (typeof data === "object" && data !== null) {
            wrappedData = {
                cid: this.conversationId,
                ...data
            };
        } else {
            console.error(`Invalid data type for SSE event ${event}:`, typeof data);
            return; // Skip sending invalid data
        }

        const payload = JSON.stringify(wrappedData).replace(/\n/g, "\\n");
        this.res.write(`event: ${event}\ndata: ${payload}\n\n`);
        this.lastEmitTime = Date.now();

        // Store in replay
        await this.addToReplyMessage(event, wrappedData);
    }
    emit(event, data) {
        if (this.res.writableEnded) return;
        console.log(event + " : " + data)
        this.send(event, data);
    }
    emitContent(content) {
        if (this.isGenerating) {
            this.emitLoadingStatus("Generating");
            this.isGenerating = true
        }
        this.send("content", { content });
    }
    emitThinking() {
        this.send("thinking", {});
    }
    emitThinkingContent(content) {
        this.send("thinking", { content });
    }
    emitStepAgent() {
        this.send("stepAgent", {});
    }
    emitStepAgentGoal() {
        this.send("stepAgentGoal", {});
    }
    emitStepAgentGoalContent(content) {
        this.send("stepAgentGoal", { content });
    }
    emitKnowledge() {
        this.send("knowledge", {});
    }
    emitKnowledgeItems(items) {
        this.send("knowledge", { items });
    }
    emitSearch() {
        this.send("search", {});
    }
    emitFileData() {
        this.send("fileData", {});
    }
    async emitFinalResponse(content) {
        if (this.isGenerating) {
            this.emitLoadingStatus("Generating");
            this.isGenerating = true
        }
        this.send("finalResponse", { content });
    }

    async addToReplyMessage(event, obj) {
        await appendRedisData({
            key: setRedisReplyMessageKey(this.sessionId),
            value: {
                event: event,
                object: obj,
            },
            expiryInSeconds: 60 * 60 // 1 hour
        })
    }
    emitSwarmMap(obj) {
        this.send("swarmMap", { swarmMap: obj });
    }
    async emitSwarmId(id) {
        this.send("swarmId", { swarmId: id });
    }

    async emitSearchUrls(citations) {
        this.send("searchUrls", { urls: [], citations });
    }

    async emitFinish() {
        this.send("finish", {});
        await this.stopConversationPolling();
        this.cleanUp();
        this.res.end();
    }

    emitLoadingStatus(status) {
        if (status === "Generating") {
            this.clearQueue();
            this.stopEmitter();
            this.stopFallback();
            this.isGenerating = true;
            this.lastRealStatus = "Generating";
            this.send("loadingStatus", { status });
            setTimeout(() => {
                this.isGenerating = false;
                this.startEmitter();
            }, 2000);
        } else {
            this.queue.push(status);
        }
    }

    clearQueue() {
        this.queue = [];
    }

    startEmitter() {
        if (this.interval || this.isGenerating) return;
        this.interval = setInterval(() => {
            if (this.queue.length > 0) {
                const nextStatus = this.queue.shift();
                this.lastRealStatus = nextStatus;
                this.send("loadingStatus", { status: nextStatus });
            }
        }, 1500);
    }

    stopEmitter() {
        clearInterval(this.interval);
        this.interval = null;
    }

    startFallbackMonitor() {
        if (!this.fallbackInterval) return;
        this.fallbackInterval = setInterval(() => {
            const now = Date.now();
            const idleTime = now - this.lastEmitTime;
            if (
                idleTime > 5000 &&
                this.queue.length === 0 &&
                !this.isGenerating &&
                this.lastRealStatus
            ) {
                const fallback = this.getRandomFallbackTail();
                this.send("loadingStatus", {
                    status: `${this.lastRealStatus}, ${fallback}`,
                });
            }
        }, 3000);
    }

    stopFallback() {
        clearInterval(this.fallbackInterval);
        this.fallbackInterval = null;
    }

    exploitationFlag(userBan, sessionBan) {
        this.send("exploitationFlag", {
            userBan: userBan,
            sessionBan: sessionBan,
        });
    }

    async emitNextThought(nextThought) {
        this.send("nextThought", { nextThought });
    }

    async emitAgentCitations(agentCitationsObj) {
        this.send("agenticCitation", { agentCitations: agentCitationsObj });
    }
    async emitConversationId(cId) {
        if (!this.conversationId) {
            this.conversationId = cId;
        }
        this.send("conversationId", { conversationId: this.conversationId });
    }

    async emitSuccesAbort() {
        this.send("successAbort", { message: "Chat session successfully aborted." });
        await this.stopConversationPolling();
    }
    getRandomFallbackTail() {
        const parts = [
            "hang tight",
            "almost there",
            "still thinking",
            "please wait",
            "hold on",
            "just a sec",
            "crunching data",
            "analyzing deeply",
            "checking more sources",
            "refining the answer",
            "reviewing context",
            "doing the hard work",
            "working through details",
            "evaluating possibilities",
            "navigating complexity",
            "fine-tuning your result",
        ];
        return parts[Math.floor(Math.random() * parts.length)];
    }
    async errorEvent(message) {
        if (this.res.writableEnded) return;
        this.send("error", { message, isBreakage: true });
        await this.addToReplyMessage("error", { message, isBreakage: true });
        await this.stopConversationPolling();
    }

    async stopConversationPolling() {
        const data = await getRedisData(`conversation:${this.conversationId}`);
        if (!data) return
        await setRedisData({
            key: `conversation:${this.conversationId}`,
            value: {
                isAbort: data.isAbort || false,
                isCompleted: true
            },
            expiryInSeconds: 100
        })
    }

    // crawl page 
    async emitCrawlPageStatus(url) {
        const fc = new FirecrawlApp({
            apiKey: `${envVariables.FIRECRAWL_API_KEY}`
        })
        const metaData = await fc.scrapeUrl(url, {
            formats: [] // Empty array skips markdown/content processing
        });
        console.log("Crawl Metadata:", metaData);
        if (metaData && metaData.metadata) {
            const metaDataProcessed = {
                title: metaData.metadata.title || "",
                description: metaData.metadata.description || "",
                favicon: metaData.metadata.favicon || "",
            }
            this.send("crawlPageStatus", { url, metadata: metaDataProcessed });
        }

    }
    // TODO: implement
    cleanUp() { }
}

export default async function handleSSEChat(req, res) {
    res.set({
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
    });
    res.flushHeaders();
    res.write("retry: 5000\n\n"); // Reconnect delay hint for client
    res.socket.setTimeout(0); // Prevent 2 min timeout
    // abort controller setup
    const body = req.body || {}; // use middleware or parse manually
    await deleteRedisData(setRedisReplyMessageKey(body.sessionId || "defaultSession"));
    await deleteRedisData(`replayExpire:${body.sessionId || "defaultSession"}`);
    const emitter = new SSEEmitter(res, body.sessionId || null, body.intentModel && body.intentModel.includes("mtr"));

    emitter.conversationId = uuidv4()
    await emitter.emitConversationId(emitter.conversationId);

    setRedisData({
        key: `conversation:${emitter.conversationId}`,
        value: {
            isAbort: false,
            isCompleted: false
        },
        expiryInSeconds: 60 * 60  // 1 hour
    })

    // heart beat setup
    const heartbeatInterval = setInterval(() => {
        emitter.send("ping", { ts: Date.now() });
    }, 15000); // 15s heartbeat

    // Handle cleanup on client disconnect
    res.on("close", () => {
        clearInterval(heartbeatInterval);
        emitter.cleanUp();
        console.log("❌ Client disconnected.");
    });

    try {
        const validate = chatSchema.parse(body);
        if (validate.error) {
            emitter.send("error", { message: validate.error.details[0].message });
            res.end();
            return;
        }
        console.log("💬 New chat request:", body, body.prompt.length);
        let newPrompt = body.prompt;
        if (!req.user.isAdmin) {
            const newEnhancedPrompt = await nonAdminPromptEnhancer(newPrompt, emitter);
            if (newEnhancedPrompt) {
                newPrompt = newEnhancedPrompt;
            }
        }

        // update credits

        await chatCore(
            body.prompt,
            body.sessionId,
            body.mode,
            body.isSwarm,
            body.swarmIds,
            body.isAutoSwarm,
            body.workflowId,
            emitter,
            req.user.isAdmin || false, // Pass admin status
            req.user.id,
            body.collectionIds || [],
            body.intentModel || [],
            req,
            body.persistantAgent
        );
    } catch (error) {
        console.error("💥 Chat error:", error);
        emitter.send("error", { message: error.message, isBreakage: true });
        res.end();
    }
}
