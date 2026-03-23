import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { GPT5_4 } from "../../services/lang/llmModels.js";
import { openaiLLm } from "../../services/lang/llms.js";
import { tool } from "@langchain/core/tools";
import { queryPinecone } from "../../services/pineconeStore.js";
import { textLarge3 } from "../../config/constants.js";
import z from "zod";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

const decisionRAGTool = (userId) => {
    if (!userId) {
        throw new Error("userId is required for decisionRAGTool");
    }
    return tool(
        async function (props) {
            try {
                const { query } = props;
                console.log(`[decisionRAGTool] Received query: "${query}" for userId: ${userId}`);
                const data = await queryPinecone(
                    query,
                    70,
                    {
                        indexName: "decision-audit",
                        embeddingModel: textLarge3,
                        dimension: 1024
                    },
                    {
                        rerank: false,
                    },
                    {
                        userId: userId
                    }
                );
                console.log(`[decisionRAGTool] Retrieved ${data?.length || 0} relevant documents for query: "${query}"`);
                console.log("[decisionRAGTool] Retrieved documents:", data);
                console.log(`here is RAG results, this is array of object and j means jobId and p means actual decision : ${data.map((d) => (`j: ${d.metadata.jobId}, p: ${d.pageContent}`)).join("\n\n")}`);
                return `here is RAG results, this is array of object and j means jobId and p means actual decision : ${data.map((d) => (`j: ${d.metadata.jobId}, p: ${d.pageContent}`)).join("\n\n")}`;
            } catch (error) {
                console.error("[decisionRAGTool] Error:", error.message);
                return `Failed to execute decisionRAGTool: ${error.message} `;
            }
        },
        {
            name: "getMadeDecisions",
            description: "use this tool to fetch the decisions that system made for user.",
            schema: z.object({
                query: z.string().describe("the question or query to fetch relevant decisions for. this is RAG query so keep it small consice and direct. 1-4 words only.")
            })
        }
    );
}

export async function askDecision(req, res) {
    try {
        res.set({
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive"
        });
        res.flushHeaders();
        res.write("retry: 5000\n\n");
        res.write("event: loading\n");
        res.write(`data: ${JSON.stringify({ message: "Initializing decision agent..." })}\n\n`);
        const { prompt, userId, chatMemory } = req.body || {};

        if (!prompt || typeof prompt !== "string" || prompt.trim() === "" || prompt.length > 5000) {
            res.write("event: error\n");
            res.write(`data: ${JSON.stringify({
                success: false,
                message: "Invalid prompt. Prompt must be a non-empty string with a maximum length of 5000 characters."
            })}\n\n`);
            return res.end();
        }

        if (!Array.isArray(chatMemory) || chatMemory.some((msg) => typeof msg !== "object" || !msg.role || !msg.content || typeof msg.content !== "string" || msg.content.trim() === "" || msg.content.length > 5000 || !["user", "assistant", "system"].includes(msg.role))) {
            res.write("event: error\n");
            res.write(`data: ${JSON.stringify({
                success: false,
                message: "Invalid chatMemory. chatMemory must be an array of messages with role and content. Each message must have a role of 'user', 'assistant', or 'system' and content must be a non-empty string with a maximum length of 5000 characters. Example: [{ role: 'user', content: 'Hello' }, { role: 'assistant', content: 'Hi there!' }]"
            })}\n\n`);
            return res.end();
        }
        console.log("[askDecision] Received request with prompt and chatMemory", { prompt, chatMemory });
        const sendEvent = async (event, data) => {
            if (res.writableEnded) return;
            res.write(`event: ${event}\n`);
            res.write(`data: ${JSON.stringify(data)}\n\n`);
        };

        let isClientDisconnected = false;
        req.on("close", () => {
            isClientDisconnected = true;
        });

        const llm = openaiLLm(GPT5_4);
        const agent = createReactAgent({
            llm,
            tools: [decisionRAGTool(userId)]
        });

        const askDecisionResponse = agent.streamLog({
            messages: [
                new SystemMessage("you are decision finder agent who takes the instructions from user , understand what user is looking for , use 'getMadeDecisions' tool to find the relevant context and then answer properly. "),
                new SystemMessage("you are not general purpose assistant , your main goal is to find the relevant decisions that system made for user in past and provide them to user as answer. if user try to change topic and ask something else that is not related to decision finding. "),
                new SystemMessage(`response format :  
                    actual response 
                    <jobIds:12,56,124,78>
                `),
                ...chatMemory.map((msg) => {
                    return msg.role === "user" ? { role: "user", content: msg.content } : { role: "assistant", content: msg.content };
                }),
                new HumanMessage(prompt)
            ]
        });

        let mergedRes = "";
        console.log("[askDecision] Started streaming response from agent...");
        for await (const messages of askDecisionResponse) {
            for (const msg of messages.ops) {
                if (msg?.path?.includes("streamed_output") && msg?.path?.toLowerCase().includes("openai")) {
                    const token = msg?.value?.text || "";
                    if (token) {
                        console.log("[askDecision] Streaming token:", token);
                        mergedRes += token;
                        await sendEvent("chunk", { token });
                    }
                }
            }
        }
        console.log("[askDecision] Completed streaming response from agent. Final merged response:", mergedRes);
        await sendEvent("done", {
            status: "completed",
        });

        res.end();
    } catch (error) {
        console.error("[askDecision] Error:", error.message);

        if (!res.headersSent) {
            return res.status(500).json({
                success: false,
                message: "Failed to ask decision",
                error: error.message
            });
        }

        if (!res.writableEnded) {
            res.write("event: error\n");
            res.write(`data: ${JSON.stringify({
                success: false,
                message: "Failed to ask decision",
                error: error.message
            })}\n\n`);
            res.end();
        }
    }
}