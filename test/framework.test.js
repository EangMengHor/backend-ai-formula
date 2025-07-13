import { framework } from "../src/services/lang/core/framework.js";

const agent = new framework({
    prompt: "Find hidden accumulation patterns in AAPL.",
    stockName: "AAPL",
    type: "stock", // or "crypto"
    sessionId: "demo-session"
});

await agent.init();