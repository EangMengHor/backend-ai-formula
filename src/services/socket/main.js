// --- Rewritten SSEEmitter using Server-Sent Events instead of WebSocket ---

import { appendRedisData, deleteRedisData, getRedisData, setRedisData } from "../../db/redis.js";
import { fetchUrlsMetadata } from "../../getMetadataOfUrl.js";
import { chatSchema } from "../../Schema.js";
// import { chat } from "../lang/chat/main.js";
import { chatCore } from "../lang/core/index.js";
import { nonAdminPromptEnhancer } from "../lang/nonAdminPromptEnhancer.js";
import { v4 as uuidv4 } from "uuid"; // Importing uuid for unique ID generation
// reply message redis key

const setRedisReplyMessageKey = (sessionId) => `replyMessage:${sessionId}`;
class SSEEmitter {
    constructor(res, sessionId) {
        this.res = res;
        this.queue = [];
        this.interval = null;
        this.isGenerating = false;
        this.fallbackInterval = null;
        this.lastEmitTime = Date.now();
        this.lastRealStatus = null;
        this.startEmitter();
        this.startFallbackMonitor();
        this.conversationId = null;
        this.sessionId = sessionId || null; // Use provided sessionId or null
        console.log("SSEEmitter initialized with sessionId:", this.sessionId);
        this.res.on("error", () => this.cleanUp());
    }

    send(event, data) {
        if (this.res.writableEnded) return;
        const payload = JSON.stringify(data).replace(/\n/g, "\\n");
        this.res.write(`event: ${event}\ndata: ${payload}\n\n`);
        this.lastEmitTime = Date.now();
    }
    emit(event, data) {
        if (this.res.writableEnded) return;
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

        if (content.length > 0) {
            this.addToReplyMessage("finalResponse", {
                content: content,
            })
        }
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
        await this.addToReplyMessage("swarmId", { swarmId: id });
    }

    async emitSearchUrls(urls) {
        this.send("searchUrls", { urls: urls });
        console.log("emitted search urls:", urls);
        await this.addToReplyMessage("searchUrls", {
            urls: urls
        })
    }

    async emitFinish() {
        this.send("finish", {});
        await this.stopConversationPolling();
        await this.addToReplyMessage("finish", {});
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
                this.addToReplyMessage("loadingStatus", { status: nextStatus });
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
        this.addToReplyMessage("nextThought", { nextThought });
    }

    async emitAgentCitations(agentCitationsObj) {
        console.log("Emitting agent citations:", agentCitationsObj);
        this.send("agenticCitation", { agentCitations: agentCitationsObj });
        await this.addToReplyMessage("agenticCitation", { agentCitations: agentCitationsObj });
    }
    async emitConversationId(cId) {
        if (!this.conversationId) {
            this.conversationId = cId;
        }
        this.send("conversationId", { conversationId: this.conversationId });
        await this.addToReplyMessage("conversationId", { conversationId: this.conversationId });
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
        console.log("Conversation polling stopped for ID:", this.conversationId);
    }

    cleanUp() {


    }

}

export default async function handleSSEChat(req, res) {

    console.log("user is ", req.user.isAdmin, " admin and using chat.", req.body);
    res.set({
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
    });
    res.flushHeaders();
    res.socket.setTimeout(0); // Prevent 2 min timeout
    res.write("retry: 5000\n\n"); // Reconnect delay hint for client
    // abort controller setup
    const body = req.body || {}; // use middleware or parse manually
    await deleteRedisData(setRedisReplyMessageKey(body.sessionId || "defaultSession"));
    await deleteRedisData(`replayExpire:${body.sessionId || "defaultSession"}`);
    const emitter = new SSEEmitter(res, body.sessionId || null);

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
        console.log("collectionId is ", body.collectionIds);
        let newPrompt = body.prompt;
        if (!req.user.isAdmin) {
            const newEnhancedPrompt = await nonAdminPromptEnhancer(newPrompt, emitter);
            if (newEnhancedPrompt) {
                newPrompt = newEnhancedPrompt;
                console.log("Enhanced Prompt:", newPrompt);
            }
        }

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
            body.intentModel || []
        );
    } catch (error) {
        console.error("💥 Chat error:", error);
        emitter.send("error", { message: error.message, isBreakage: true });
        res.end();
    } finally {

    }
}
