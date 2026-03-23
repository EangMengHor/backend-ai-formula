import axios from "axios";
import Bottleneck from "bottleneck";
import envVariables from "../../config/envConfig.js";
import { wrapWithRetry } from "../../utils/utils.js";

// 🚀 Optimized Bottleneck config
const limiter = new Bottleneck({
    minTime: 50,                 // ~20 req/sec max
    maxConcurrent: 5,            // only 5 requests in-flight at once
    reservoir: 500,              // max requests in each window
    reservoirRefreshAmount: 500, // refill reservoir
    reservoirRefreshInterval: 60 * 1000, // every 60s
});

async function sendCoreEmail({
    senderName,
    recipientEmail,
    subject,
    emailContent,
    id,
    isPodcast,
    isPreprocessing = false
}) {
    try {
        console.log(id, "sendCoreEmail called");
        const message = await limiter.schedule(() =>
            axios.post(`${envVariables.N8N_SERVER_URL}/send-core-email`, {
                senderName,
                receiverEmail: recipientEmail,
                title: subject,
                emailContent,
                id: id,
                isPodcast,
                isPreprocessing: isPreprocessing
            })
        );
        console.log("sendCoreEmail response:", message.data);
        if (!message.data?.success) {
            throw new Error("Failed to send email: " + (message.data?.error || "Unknown error"));
        }
        return message.data;
    } catch (error) {
        throw error;
    }
}

// ✅ Retry up to 7 times with 5s delay
export default wrapWithRetry(sendCoreEmail, 7, 5000);
