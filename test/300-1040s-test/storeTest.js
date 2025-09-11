import { storeLongTextLogs } from "../../src/db/services/MTR/storeLongTextLogs.js"

(
    async function () {
        try {

            const data = await storeLongTextLogs({
                sessionId: "test-session-id",
                analysisReport: "This is a test analysis report.",
                name: "Test User",
                amendmentLink: "http://example.com/amendment"
            })
            console.log("Data stored successfully:", data);
        } catch (error) {
            console.error("Error storing long text logs:", error);
        }
    }
)()