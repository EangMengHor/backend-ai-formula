import axios from "axios";
import { EventEmitter } from "events";
import envVariables from "../../config/envConfig.js";

export async function getUncensoredAnswer({
    messages,
    model = "llama31-ablit-q8",
    stream = false,
    timeout = 180000, // 3 min default timeout
}) {
    const event = new EventEmitter();

    try {
        if (stream) {
            const response = await axios({
                method: "post",
                url: `${envVariables.UNCENSORED_MODEL}/api/chat`,
                data: {
                    model, messages, stream: true, options: {
                        num_predict: 60000,     // **Critical: overrides Ollama default limit**
                    }
                },
                responseType: "stream",

                timeout, // axios-level timeout fallback
            });

            // Clean buffer assembly (handle partial JSON fragments)
            let buffer = "";

            response.data.on("data", (chunk) => {
                buffer += chunk.toString();

                // Split by newlines (Ollama streams one JSON object per line)
                const lines = buffer.split("\n");
                buffer = lines.pop() || ""; // keep last incomplete line

                for (const line of lines) {
                    const trimmed = line.trim();
                    if (!trimmed) continue;
                    try {
                        const json = JSON.parse(trimmed);
                        if (json.message?.content) event.emit("data", json.message.content);
                        if (json.done) event.emit("end");
                    } catch (err) {
                        // Silently ignore malformed partials
                    }
                }
            });

            response.data.on("end", () => {
                if (buffer.trim()) {
                    try {
                        const json = JSON.parse(buffer);
                        if (json.message?.content) event.emit("data", json.message.content);
                    } catch { }
                }
                event.emit("end");
            });

            response.data.on("error", (err) => {
                event.emit("error", err);
            });

            // Add helper cleanup method
            event.abort = () => {
                event.removeAllListeners();
            };

            return event;
        } else {
            const response = await axios.post(
                `${envVariables.UNCENSORED_MODEL}/api/chat`,
                { model, messages, stream: false },
                { timeout }
            );
            return response.data;
        }
    } catch (error) {
        // Graceful structured logging
        const message =
            error.response?.data?.error ||
            error.message ||
            "Unknown uncensored model error";
        console.error(`[UncensoredModel] Error: ${message}`);
        throw new Error(message);
    }
}
