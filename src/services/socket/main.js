// --- Rewritten SSEEmitter using Server-Sent Events instead of WebSocket ---

import { fetchUrlsMetadata } from "../../getMetadataOfUrl.js";
import { chatSchema } from "../../Schema.js";
// import { chat } from "../lang/chat/main.js";
import { chatCore } from "../lang/core/index.js";
import { nonAdminPromptEnhancer } from "../lang/nonAdminPromptEnhancer.js";

class SSEEmitter {
    constructor(res) {
        this.res = res;
        this.queue = [];
        this.interval = null;
        this.isGenerating = false;
        this.fallbackInterval = null;
        this.lastEmitTime = Date.now();
        this.lastRealStatus = null;
        this.startEmitter();
        this.startFallbackMonitor();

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
    emitFinalResponse(content) {

        if (this.isGenerating) {
            this.emitLoadingStatus("Generating");
            this.isGenerating = true
        }
        this.send("finalResponse", { content });
    }
    emitSwarmMap(obj) {
        this.send("swarmMap", { swarmMap: obj });
    }
    emitSwarmId(id) {
        this.send("swarmId", { swarmId: id });
    }

    async emitSearchUrls(urls) {
        this.send("searchUrls", { urls: urls });
        console.log("emitted search urls:", urls);
    }

    emitFinish() {
        this.send("finish", {});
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
        if (this.fallbackInterval) return;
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

    emitNextThought(nextThought) {
        this.send("nextThought", { nextThought });
    }

    emitAgentCitations(agentCitationsObj) {
        console.log("Emitting agent citations:", agentCitationsObj);
        this.send("agenticCitation", { agentCitations: agentCitationsObj });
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

    errorEvent(message) {
        if (this.res.writableEnded) return;
        this.send("error", { message, isBreakage: true });
    }
    cleanUp() {
        this.stopEmitter();
        this.stopFallback();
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
    const emitter = new SSEEmitter(res);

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
        const body = req.body || {}; // use middleware or parse manually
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
        );
    } catch (error) {
        console.error("💥 Chat error:", error);
        emitter.send("error", { message: error.message, isBreakage: true });
        res.end();
    }
}
