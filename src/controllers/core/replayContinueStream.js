import { getRedisStream } from "../../db/connections/redis.js";
import { apiError } from "../../services/rest/response/apiError.response.js";

export async function replayContinueStream(req, res) {
    // set header with improved SSE headers
    res.set({
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
        "X-Accel-Buffering": "no", // Disable nginx buffering
        "Access-Control-Allow-Origin": "*", // For CORS support
    });
    res.flushHeaders();

    // Keep track of connection state
    let isConnectionClosed = false;
    let redisPollingInterval = null;
    const send = (event, data) => {
        if (res.writableEnded || isConnectionClosed) {
            return false;
        }
        try {
            const payload = JSON.stringify(data);
            res.write(`id: ${Date.now()}\nevent: ${event}\ndata: ${payload}\n\n`);
            return true;
        } catch (error) {
            console.error("Error sending data:", error);
            return false;
        }
    }

    // Send heartbeat to keep connection alive
    const heartbeatInterval = setInterval(() => {
        if (!send("heartbeat", { timestamp: Date.now() })) {
            cleanupConnection();
        }
    }, 30000); // Send heartbeat every 30 seconds

    // Set a global timeout to prevent hanging connections
    const connectionTimeout = setTimeout(() => {
        console.log("Connection timeout reached");
        send("timeout", { message: "Connection timeout reached" });
        cleanupConnection();
    }, 10 * 60 * 1000); // 10 minutes max connection time

    // Function to clean up all resources
    const cleanupConnection = () => {
        isConnectionClosed = true;
        clearInterval(heartbeatInterval);
        clearInterval(redisPollingInterval);
        clearTimeout(connectionTimeout);

        if (!res.writableEnded) {
            res.end();
        }
    };

    try {
        // Check for last-event-id in headers for reconnection support
        let { lastReadedIndex, sessionId } = req.body;
        const lastEventId = req.headers['last-event-id'];

        if (lastEventId && !lastReadedIndex) {
            try {
                lastReadedIndex = parseInt(lastEventId, 10);
            } catch (e) {
                console.warn("Invalid last-event-id header:", lastEventId);
            }
        }

        if (!sessionId || typeof lastReadedIndex !== 'number') {
            send("error", {
                error: "Session ID and last read index are required.",
                code: "INVALID_PARAMS"
            });
            cleanupConnection();
            return;
        }

        const replyMessageKey = `replyMessage:${sessionId}`;
        console.log(`Processing stream for key: ${replyMessageKey}, starting at index: ${lastReadedIndex}`);

        let currentIndex = lastReadedIndex - 1;
        let isFinishOrError = false;
        let consecutiveEmptyResponses = 0;
        const MAX_EMPTY_RESPONSES = 50; // To prevent infinite polling when no data

        let openReplay = true;
        const processStream = async () => {
            try {
                if (isConnectionClosed) return true;
                openReplay = false


                // Get data from Redis starting from current index

                console.log(`Fetching data from Redis stream starting at index: ${currentIndex}`);
                const redisReplayData = await getRedisStream({
                    key: replyMessageKey,
                    start: currentIndex,
                });

                if (redisReplayData && redisReplayData.length > 0) {
                    consecutiveEmptyResponses = 0;
                    console.log(`Found ${redisReplayData.length} new messages starting from index ${currentIndex}`);
                    let newIndex = currentIndex; // keep safe copy

                    // Process all available data in chunks
                    for (const item of redisReplayData) {
                        if (isConnectionClosed) return true;

                        console.log(`Sending event: ${item.event}`);
                        currentIndex++;

                        // Send the current index as the event ID for reconnection support
                        res.write(`id: ${currentIndex}\nevent: ${item.event}\ndata: ${JSON.stringify(item.object)}\n\n`);
                        newIndex++; // move index up

                        // Check if we've hit a terminal event
                        if (item.event === 'finish' || item.event === 'error') {
                            isFinishOrError = true;
                            break;
                        }
                    }
                    currentIndex = newIndex;

                    // If we found a terminal event, end the stream
                    if (isFinishOrError) {
                        console.log("---------replay finished or error---------");
                        send("end", { message: "Replay stream ended." });
                        cleanupConnection();
                        return true;
                    }
                } else {
                    consecutiveEmptyResponses++;
                    // If we've been polling for too long with no data, end the connection
                    if (consecutiveEmptyResponses > MAX_EMPTY_RESPONSES) {
                        console.log("Max consecutive empty responses reached");
                        send("timeout", { message: "No more data available" });
                        cleanupConnection();
                        return true;
                    }
                }
                return false;
            } catch (err) {
                console.error("Error processing stream data:", err);
                send("error", {
                    error: "Error processing stream data",
                    code: "STREAM_PROCESSING_ERROR",
                    message: err.message
                });
                cleanupConnection();
                return true;
            } finally {
                openReplay = true;
            }
        };

        // First immediate processing attempt
        const shouldStop = await processStream();
        if (shouldStop) return;

        // Set up polling interval for subsequent attempts with adaptive polling
        let pollingDelay = 5000; // Start with 500ms
        redisPollingInterval = setInterval(async () => {
            try {
                if (!openReplay) return;
                const shouldStop = await processStream();
                if (shouldStop) {
                    clearInterval(redisPollingInterval);
                } else {
                    // Implement adaptive polling: increase delay if we're getting empty responses
                    if (consecutiveEmptyResponses > 5) {
                        pollingDelay = Math.min(2000, pollingDelay * 1.5); // Gradual backoff up to 2 seconds
                    }
                }
            } catch (error) {
                console.error("Error in polling interval:", error);
                send("error", { error: "Internal server error", code: "POLLING_ERROR" });
                cleanupConnection();
            }
        }, pollingDelay);

        // Set up a connection close handler
        req.on('close', () => {
            console.log("Client connection closed");
            cleanupConnection();
        });

        req.on('error', (error) => {
            console.error("Client connection error:", error);
            cleanupConnection();
        });

    } catch (error) {
        console.error("Error in replayContinueStream:", error);
        send("error", {
            error: "An error occurred during the replay stream",
            code: "STREAM_INIT_ERROR",
            message: error.message
        });
        cleanupConnection();
    }
}