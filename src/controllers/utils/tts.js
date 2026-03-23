import envVariables from "../../config/envConfig.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import OpenAI from "openai";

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
              .replace(/#{1,6}\s+/g, '') // Remove markdown headers
              .replace(/^\s*[-*+]\s+/gm, '') // Remove bullet points
              .replace(/^\s*\d+\.\s+/gm, '') // Remove numbered lists
              .replace(/\n\s*\n/g, '\n') // Replace multiple newlines with single newline
              .replace(/\s+/g, ' ') // Replace multiple spaces with single space
              .trim();
    
    if (text.length <= maxChunkLength) return [text];
    
    const chunks = [];
    let currentChunk = "";
    let position = 0;
    
    // Process text character by character to maintain order
    while (position < text.length) {
        // Find the next sentence boundary within the chunk limit
        let chunkEnd = Math.min(position + maxChunkLength, text.length);
        
        // If we're not at the end of the text, try to find a sentence boundary
        if (chunkEnd < text.length) {
            // Look backwards from the chunk limit to find a sentence ending
            let sentenceEnd = -1;
            for (let i = chunkEnd; i > position; i--) {
                if (text[i - 1].match(/[.!?]/)) {
                    // Check if there's whitespace after the punctuation
                    if (i < text.length && text[i].match(/\s/)) {
                        sentenceEnd = i;
                        break;
                    }
                }
            }
            
            // If we found a sentence boundary, use it
            if (sentenceEnd > position) {
                chunkEnd = sentenceEnd;
            }
            // Otherwise, look for word boundary
            else {
                for (let i = chunkEnd; i > position; i--) {
                    if (text[i - 1].match(/\s/)) {
                        chunkEnd = i;
                        break;
                    }
                }
            }
        }
        
        // Extract the chunk
        const chunk = text.slice(position, chunkEnd).trim();
        
        if (chunk) {
            chunks.push(chunk);
            console.log(`Created chunk ${chunks.length}: "${chunk.substring(0, 50)}..."`);
        }
        
        position = chunkEnd;
        
        // Skip any whitespace at the beginning of the next chunk
        while (position < text.length && text[position].match(/\s/)) {
            position++;
        }
    }
    
    console.log(`Text splitting complete. Created ${chunks.length} chunks maintaining original order`);
    
    return chunks.length > 0 ? chunks : [text];
}

export async function ttsStream(req, res) {
    try {
        const {
            text,
            voice = "alloy", // default voice (11 built‑in voices available)
            model = "gpt-4o-mini-tts", // use standard model for lower latency
            response_format = "wav",  // wav for better compatibility
            speed = 1.0 // playback speed
        } = req.body;

        if (!text || typeof text !== "string" || !text.trim()) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Text is required and must be a non-empty string.")
            );
        }

        // For voice interface, use faster settings
        const isVoiceInterface = req.headers['x-voice-interface'] === 'true';
        
        // Use faster model for voice interface
        const ttsModel = isVoiceInterface ? "tts-1" : model;
        
        // Clean text for voice interface to prevent issues
        let cleanText = text;
        if (isVoiceInterface) {
            cleanText = text
                .replace(/<[^>]*>/g, '') // Remove HTML tags
                .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold markdown
                .replace(/\*(.*?)\*/g, '$1') // Remove italic markdown
                .replace(/```[\s\S]*?```/g, '') // Remove code blocks
                .replace(/`([^`]+)`/g, '$1') // Remove inline code
                .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Convert markdown links to text
                .replace(/#{1,6}\s+/g, '') // Remove markdown headers
                .replace(/\n+/g, ' ') // Replace multiple newlines with single space
                .replace(/\s+/g, ' ') // Replace multiple spaces with single space
                .trim();
            
            if (!cleanText) {
                return res.status(400).json(
                    new apiError(400, "Bad Request", "No valid text content found after cleaning.")
                );
            }
        }
        
        // Prepare streaming headers and flush them immediately
        res.setHeader("Content-Type", `audio/${response_format}`);
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");
        res.setHeader("Transfer-Encoding", "chunked");
        res.setMaxListeners(0); // remove limit
        
        if (typeof res.flushHeaders === "function") {
            res.flushHeaders();
        }

        // Smaller chunks for voice interface for faster initial response
        const chunkSize = isVoiceInterface ? 150 : 500;
        const chunks = splitTextIntoChunks(cleanText, chunkSize);

        console.log(`TTS processing ${chunks.length} chunks for ${isVoiceInterface ? 'voice interface' : 'regular'} request`);
        console.log(`Original text length: ${cleanText.length}`);
        console.log(`First 200 chars of original: ${cleanText.substring(0, 200)}`);
        
        // Log all chunks to verify order
        chunks.forEach((chunk, index) => {
            console.log(`Chunk ${index + 1}/${chunks.length}: ${chunk.substring(0, 100)}...`);
        });

        for (let i = 0; i < chunks.length; i++) {
            const chunk = chunks[i];
            
            try {
                console.log(`Processing TTS chunk ${i + 1}/${chunks.length}: ${chunk.substring(0, 50)}...`);
                
                const apiResponse = await openai.audio.speech.create({
                    model: ttsModel,
                    voice,
                    input: chunk,
                    response_format,
                    speed
                });

                // Stream the audio data
                if (apiResponse.body) {
                    if (apiResponse.body.getReader) {
                        const reader = apiResponse.body.getReader();
                        while (true) {
                            const { done, value } = await reader.read();
                            if (done) break;
                            
                            if (!res.writableEnded) {
                                res.write(value);
                                if (typeof res.flush === "function") res.flush();
                            } else {
                                console.log("Response ended while writing TTS data");
                                return;
                            }
                        }
                    } else if (typeof apiResponse.body[Symbol.asyncIterator] === "function") {
                        for await (const chunkData of apiResponse.body) {
                            if (!res.writableEnded) {
                                res.write(chunkData);
                                if (typeof res.flush === "function") res.flush();
                            } else {
                                console.log("Response ended while writing TTS data");
                                return;
                            }
                        }
                    } else if (typeof apiResponse.body.pipe === "function") {
                        for await (const chunkData of apiResponse.body) {
                            if (!res.writableEnded) {
                                res.write(chunkData);
                                if (typeof res.flush === "function") res.flush();
                            } else {
                                console.log("Response ended while writing TTS data");
                                return;
                            }
                        }
                    } else {
                        throw new Error("Response body is not streamable.");
                    }
                } else {
                    throw new Error("No response body from OpenAI TTS.");
                }

                // For voice interface, add minimal pause between chunks (except last one)
                // For regular TTS, add slightly longer pause for natural speech rhythm
                if (i < chunks.length - 1) {
                    const silenceBuffer = isVoiceInterface ? 
                        Buffer.alloc(110) : // ~25ms silence 
                        Buffer.alloc(220);  // ~50ms silence
                    
                    if (!res.writableEnded) {
                        res.write(silenceBuffer);
                        if (typeof res.flush === "function") res.flush();
                    }
                }
                
                console.log(`Completed TTS chunk ${i + 1}/${chunks.length}`);
                
            } catch (chunkError) {
                console.error(`Error processing TTS chunk ${i + 1}:`, chunkError);
                // Continue with next chunk instead of failing entirely
                continue;
            }
        }
        
        console.log("TTS streaming completed successfully");
        res.end();
        
    } catch (error) {
        console.error("Error in TTS streaming service:", error);
        if (error.stack) {
            console.error(error.stack);
        }
        
        // If the connection was reset, do not throw a server error
        if (error.code === "ECONNRESET" || error.code === "EPIPE") {
            // Simply end the response if not already finished
            if (!res.headersSent) res.end();
            return;
        }
        
        if (!res.headersSent) {
            if (error?.status === 400 || error?.error?.code === 'invalid_request_error') {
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