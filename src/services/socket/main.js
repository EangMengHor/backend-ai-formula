import { fetchUrlsMetadata } from "../../getMetadataOfUrl.js";
import { chatSchema } from "../../Schema.js";
import { chat } from "../lang/chat/main.js";
import { GPT4o_mini } from "../lang/llmModels.js";
import { openaiLLm } from "../lang/llms.js";

class SocketEmitter {
  constructor(socket) {
    this.socket = socket;
    this.queue = [];
    this.interval = null;
    this.isGenerating = false;
    this.fallbackInterval = null;
    this.lastEmitTime = Date.now();
    this.lastRealStatus = null; // Store the last real user-facing message

    this.startEmitter();
    this.startFallbackMonitor();
  }

  emitDefineGoal() {
    this.socket.emit("event", { type: "defineGoal" });
  }

  emitContent(content) {
    this.socket.emit("event", { content });
  }

  // emitEstimation(estimatedSteps, estimatedTime) {
  //     this.socket.emit('event', { estimatedSteps, estimatedTime });
  // }

  emitThinking() {
    this.socket.emit("event", { type: "thinking" });
  }

  emitThinkingContent(content) {
    this.socket.emit("event", { content });
  }

  emitStepAgent() {
    this.socket.emit("event", { type: "stepAgent" });
  }

  emitStepAgentGoal() {
    this.socket.emit("event", { type: "stepAgentGoal" });
  }

  emitStepAgentGoalContent(content) {
    this.socket.emit("event", { type: "stepAgentGoal", content });
  }

  emitKnowledge() {
    this.socket.emit("event", { type: "knowledge" });
  }

  emitKnowledgeItems(items) {
    this.socket.emit("event", { items });
  }

  emitSearch() {
    this.socket.emit("event", { type: "search" });
  }

  emitFileData() {
    this.socket.emit("event", { type: "fileData" });
  }

  async emitSearchUrls(urls) {
    console.log("urls", urls);
    const metadata = await fetchUrlsMetadata(urls);
    console.log("metadata", metadata);
    this.socket.emit("event", {
      type: "searchUrls",
      urls: metadata,
    });
  }
  emitFinalResponse(content) {
    this.socket.emit("event", { type: "finalResponse", content });
  }
  emitFinish() {
    this.socket.emit("event", { type: "finish" });
  }

  // swarm()
  emitSwarmMap(obj) {
    this.socket.emit("event", { type: "swarmMap", swarmMap: obj });
  }

  emitSwarmId(id) {
    this.socket.emit("event", { type: "swarmId", swarmId: id });
  }

  emitLoadingStatus(status) {
    if (status === "Generating") {
      this.clearQueue();
      this.stopEmitter();
      this.stopFallback();
      this.isGenerating = true;
      this.lastRealStatus = "Generating"; // still store it for consistency
      this.emitStatus("Generating");

      setTimeout(() => {
        this.isGenerating = false;
        this.startEmitter();
      }, 2000); // show Generating for 2 seconds
    } else {
      this.queue.push(status);
    }
  }

  emitStatus(status) {
    this.lastEmitTime = Date.now();
    this.socket.emit("event", { type: "loadingStatus", status });
  }

  clearQueue() {
    this.queue = [];
  }

  stopEmitter() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
  }

  stopFallback() {
    if (this.fallbackInterval) {
      clearInterval(this.fallbackInterval);
      this.fallbackInterval = null;
    }
  }

  startEmitter() {
    if (this.interval || this.isGenerating) return;

    this.interval = setInterval(() => {
      if (this.queue.length > 0) {
        const nextStatus = this.queue.shift();
        this.lastRealStatus = nextStatus; // store real status
        this.emitStatus(nextStatus);
      }
    }, 1500); // emit real statuses every 1.5s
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
        this.lastRealStatus !== null
      ) {
        const fallback = this.getRandomFallbackTail();
        const combinedMessage = `${this.lastRealStatus}, ${fallback}`;
        this.emitStatus(combinedMessage);
      }
    }, 3000); // every 3s after first 5s idle
  }

  getRandomFallbackTail() {
    const fallbackParts = [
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

    return fallbackParts[Math.floor(Math.random() * fallbackParts.length)];
  }

  emit(key, value) {
    this.socket.emit(key, value);
  }

  // acknowledge
}

export default async function handleSocketSerivce(socket) {
  // Create an instance of the SocketEmitter
  const socketEmitter = new SocketEmitter(socket);

  socket.on("connect", () => {
    console.log("Client connected:", socket.id);
  });
  socket.on(
    "chat",
    async function ({
      prompt,
      sessionId,
      mode,
      isSwarm,
      swarmIds,
      isAutoSwarm,
      workflowId,
    }) {
      try {
        const validate = chatSchema.parse({ prompt, sessionId });
        if (validate.error) {
          socket.emit("error", { message: validate.error.details[0].message });
          return;
        }
        console.log(
          "prompt",
          prompt,
          sessionId,
          mode,
          isSwarm,
          swarmIds,
          isAutoSwarm,
          workflowId
        );
        await chat(
          prompt,
          sessionId,
          mode,
          isSwarm,
          swarmIds,
          isAutoSwarm,
          workflowId,
          socketEmitter
        );
      } catch (error) {
        console.error("Error in chat handler:", error);
        socket.emit("error", { message: error.message, isBreakage: true });
      }
    }
  );
}
