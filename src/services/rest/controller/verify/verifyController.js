import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { plannerAgentSchema } from "../../../../Schema.js";
import { GPT4_1, GROK_3 } from "../../../lang/llmModels.js";
import { grokLLm, openaiLLm } from "../../../lang/llms.js";
import { VerifySSE } from "./verifySSE.js";
import { getChatData } from "../../../../db/services/getChatData.js";
import { trimMessages } from "../../../../chatHistoryTokenLimiter.js";
import { shortMemoryToken } from "../../../../constants.js";

export async function verifyController(req, res) {
    try {
        const { content, sessionId, isRealtime = false } = req.body;

        if (!content || !sessionId) {
            console.error("Invalid request body:", req.body);
            res.status(400).send("Invalid request body.");
            return;
        }

        const verifySSE = new VerifySSE({ res, sessionId });

        // set headers for SSE
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.flushHeaders();

        // chat memory

        await verifySSE.starterEvent({
            id: sessionId + "-chat-memory",
            message: "Check Conversation Memory"
        });

        const data = await getChatData(sessionId);

        // get all the chat history data.
        const chatHistory = data.map((item) => ({
            type: item.message.type,
            message: item.message.content,
        }));

        // shrink 
        //   const shrinkedChatHistory = await trimMessages(chatHistory, 60000);
        const shrinkedChatHistory = await trimMessages(chatHistory, shortMemoryToken);

        console.log(shrinkedChatHistory)

        await verifySSE.finishEventId(sessionId + "-chat-memory");

        await verifySSE.starterEvent({
            id: sessionId + "-planning",
            message: "Plan Verification & Suggestion Task"
        })

        const llm = grokLLm(GROK_3);

        const plannerAgentWithStructuredResponse = llm.withStructuredOutput(plannerAgentSchema, {
            strict: true,
        })

        const response = await plannerAgentWithStructuredResponse.invoke([
            new SystemMessage(`you will be given content , there can be realtime data, analysis etc. so analyze them and dynamically generate the plan to verify and suggestion on that content.`),
            new HumanMessage(`here is content to verify and suggest: ${content}`),
            new SystemMessage(`make sure not to over compicate the plan and keep it simple and effective.`),
            new SystemMessage(`${isRealtime ? "this content includes realtime data, so make sure to verify the data accuracy and suggest accordingly." : "-"}`),
            new SystemMessage(`
When generating the verification plan, follow these rules:

1. For each task, decide if it requires real-time internet data (e.g. current prices, latest news, recent financial reports).
2. If it does, append "<search>" at the END of that item. This is mandatory.
3. If it does NOT, do NOT append "<search>".

Structure your response as:
thingsToVerify: [
  "Task description <search>", // if real-time data needed
  "Task description", // if not
]

Examples:
- "Check today's BTC/USD price <search>"
- "Verify Tesla's mission statement" (no search)
`),
            new SystemMessage(`
Do not forget: "<search>" is used to signal real-time data needs. At least one item must include "<search>" if real-time data is suspected.
`),
            new HumanMessage(`this is Chat Memory : ${shrinkedChatHistory}`)
        ])

        console.log("Planner Agent Response:", response);

        await verifySSE.sentPlain([
            ...(response.thingsToVerify.map((item, index) => ({ idx: index, task: item.replaceAll('<search>', '') })) || [])
        ])

        let processedItems = 0
        for (const item of response.thingsToVerify) {
            await verifySSE.startingIndex(processedItems);
            processedItems++;
            if (processedItems == 1) {
                break; // temporary break after processing 2 items
                console.log(`Processed ${processedItems} items...`);
            }
            // Here you would typically call a function to process each item
            // For example, you might call a function to verify the item
            // await processVerification(item);
        }
        await verifySSE.finishEventId(sessionId + "-planning");

        // temporary
        res.end();
    } catch (error) {
        console.error("Error in verifyController:", error);
        res.status(500).send("Internal Server Error");
        return;
    }
}