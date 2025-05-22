import { fetchUrlsMetadata } from "../../getMetadataOfUrl.js";
import { chatSchema } from "../../Schema.js";
import { chat } from "../lang/chat/main.js";
import { GPT4o_mini } from "../lang/llmModels.js";
import { openaiLLm } from "../lang/llms.js";

class SocketEmitter {
    constructor(socket) {
        this.socket = socket;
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

    emit(key, value) {
        this.socket.emit(key, value);
    }

    // acknowledge
}

export default async function handleSocketSerivce(socket) {
    socket.on("connect", () => {
        console.log("Client connected:", socket.id);
    });

    // Create an instance of the SocketEmitter
    const socketEmitter = new SocketEmitter(socket);

    socket.on(
        "chat",
        async function ({
            prompt,
            sessionId,
            mode,
            isSwarm,
            swarmIds,
            isAutoSwarm,
            workflowId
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
