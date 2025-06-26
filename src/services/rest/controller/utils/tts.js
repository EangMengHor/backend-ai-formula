import envVariables from "../../../../envConfig.js";
import { apiError } from "../../response/apiError.response.js";
import OpenAI from "openai";
import { pipeline } from "stream/promises";

const openai = new OpenAI({ apiKey: envVariables.OPENAI_API_KEY });

// Splits text into chunks of at most maxChunkLength characters (splitting by sentences if possible)
function splitTextIntoChunks(text, maxChunkLength = 500) {
    // Clean text of special formatting that might interfere with TTS
    text = text.replace(/<[^>]*>/g, '') // Remove HTML tags
              .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold markdown
              .replace(/\*(.*?)\*/g, '$1') // Remove italic markdown
              .replace(/```[\s\S]*?```/g, '') // Remove code blocks
              .replace(/`([^`]+)`/g, '$1') // Remove inline code
              .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Convert markdown links to text
              .trim();
    
    if (text.length <= maxChunkLength) return [text];
    const chunks = [];
    let currentChunk = "";
    const sentences = text.split(/(?<=[.!?])\s+/);
    for (const sentence of sentences) {
        if ((currentChunk + sentence).length > maxChunkLength) {
            if (currentChunk.trim()) chunks.push(currentChunk.trim());
            currentChunk = sentence;
        } else {
            currentChunk += (currentChunk ? " " : "") + sentence;
        }
    }
    if (currentChunk.trim()) chunks.push(currentChunk.trim());
    return chunks;
}

export async function ttsStream(req, res) {
    try {
        const {
            text,
            voice = "alloy", // default voice (11 built‑in voices available)
            model = "gpt-4o-mini-tts", // use standard model for lower latency
            response_format = "wav",  // mp3 for better compatibility
            speed = 1.0 // playback speed
        } = req.body;

        if (!text || typeof text !== "string" || !text.trim()) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Text is required and must be a non-empty string.")
            );
        }

        // For voice interface, use faster settings
        const isVoiceInterface = req.headers['x-voice-interface'] === 'true';
        
        // Prepare streaming headers and flush them immediately
        res.setHeader("Content-Type", `audio/${response_format}`);
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");
        res.setHeader("Transfer-Encoding", "chunked");
        res.setMaxListeners(0); // remove limit
        if (typeof res.flushHeaders === "function") {
            res.flushHeaders();
        }

        const chunks = splitTextIntoChunks(text, isVoiceInterface ? 200 : 500); // Smaller chunks for voice interface

        for (let i = 0; i < chunks.length; i++) {
            const chunk = chunks[i];
            const apiResponse = await openai.audio.speech.create({
                model,
                voice,
                input: chunk,
                response_format,
                speed
            });

            // Always consume the response as an async iterator.
            if (apiResponse.body) {
                // If response body is async iterable (or has a getReader), use async iteration.
                // This uniform approach gives us control to flush after every chunk.
                if (apiResponse.body.getReader) {
                    const reader = apiResponse.body.getReader();
                    while (true) {
                        const { done, value } = await reader.read();
                        if (done) break;
                        res.write(value);
                        if (typeof res.flush === "function") res.flush();
                    }
                } else if (typeof apiResponse.body[Symbol.asyncIterator] === "function") {
                    for await (const chunkData of apiResponse.body) {
                        res.write(chunkData);
                        if (typeof res.flush === "function") res.flush();
                    }
                } else if (typeof apiResponse.body.pipe === "function") {
                    // Fallback: Convert stream to async iterator using pipeline
                    for await (const chunkData of apiResponse.body) {
                        res.write(chunkData);
                        if (typeof res.flush === "function") res.flush();
                    }
                } else {
                    throw new Error("Response body is not streamable.");
                }
            } else {
                throw new Error("No response body.");
            }

            // For voice interface, no pause between chunks for continuous speech
            if (!isVoiceInterface && i < chunks.length - 1) {
                res.write(Buffer.alloc(220)); // approx 50ms silence
                if (typeof res.flush === "function") res.flush();
            }
        }
        res.end();
    } catch (error) {
        console.error("Error in TTS streaming service:", error);
        if (error.stack) {
            console.error(error.stack);
        }
        // If the connection was reset, do not throw a server error
        if (error.code === "ECONNRESET") {
            // Simply end the response if not already finished
            if (!res.headersSent) res.end();
            return;
        }
        if (!res.headersSent) {
            if (error?.status === 400) {
                res.status(400).json(
                    new apiError(400, "Bad Request", "Text contains invalid content or exceeds limits.")
                );
            } else if (error?.error?.code === "invalid_api_key") {
                res.status(401).json(
                    new apiError(401, "Unauthorized", "Invalid OpenAI API key.")
                );
            } else if (error?.error?.code === "rate_limit_exceeded") {
                res.status(429).json(
                    new apiError(429, "Rate Limited", "Rate limit exceeded. Please try again later.")
                );
            } else {
                res.status(500).json(
                    new apiError(500, "Internal Server Error", error.message || "An error occurred while processing your request. Please try again later.")
                );
            }
        }
    }
}