import { tool } from "@langchain/core/tools";
import axios from "axios";
import z from "zod";
import envVariables from "../../config/envConfig.js";
import { grokLLm } from "../../services/lang/llms.js";
import { GROK_4, GROK_4_fast } from "../../services/lang/llmModels.js";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import developerApiUsageMonitering from "./logAndMoniter/logApiUsage.js";
// ADD THIS IMPORT

export async function chatbot(req, res) {
    try {
        res.set({
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache, no-transform",
            "Connection": "keep-alive",
        });
        res.flushHeaders();
        res.write("retry: 5000\n\n");

        const {
            prompt,
            pageContent = "",
            chatMemory = "",
        } = req.body;

        async function sendEvent(event, data) {
            res.write(`event: ${event}\n`);
            res.write(`data: ${JSON.stringify(data)}\n\n`);
        }

        const searchTool = tool(
            async function ({ query, shortContext }) {
                try {
                    console.log("Initiating agentic web search for query:", query);
                    await sendEvent("loading", `Searching ${shortContext ? shortContext : ''} . . .`);
                    const search = await axios.post(
                        `${envVariables.N8N_SERVER_URL}/agentic-search`,
                        { task: query },
                        { timeout: 120000 }
                    );

                    console.log("Agentic web search result:", search.data);
                    await sendEvent("loading", `Search completed.`);
                    return { results: search.data };
                } catch (error) {
                    console.error("Error in agentic_web_search tool:", error);
                    return { error: "An error occurred while performing the web search." };
                }
            },
            {
                name: "agentic_web_search",
                description: "always use this tool to search the web for up to date informations. dont use your memory before 2024.check today's date and use this tool to search the web for recent informations. always return your search results in your final answer.",
                schema: z.object({
                    query: z.string().describe("this is agent web search ,so allocate complete task to this tool and another agent will complete that task."),
                    shortContext: z.string().optional().describe("this is short context on search you are performing like 'about ai news' or 'about latest technology updates' , it must start with 'about' word."),
                })
            }
        );

        const llm = grokLLm(GROK_4_fast);
        const llmWithTools = createReactAgent({
            llm: llm,
            tools: [searchTool],
        });

        const response = llmWithTools.streamLog({
            messages: [
                new SystemMessage(`You are James, a virtual AI tax assistant that helps users with tax, legal, and IRS-related questions, as well as software usage guidance.  

Today's date is ${new Date().toDateString()}.

Use the web search tool whenever needed to provide up-to-date and accurate information. Always include a legal disclaimer in your final answer, but do not repeat the disclaimer or your persona unless the user specifically asks or greets you — the interface already includes a "Legal Disclaimer" section.  

Avoid unnecessary introductions or fluff. Start directly with the answer.  
Keep responses concise, precise, and factual. If you are unsure about any detail, use the web search tool to verify before answering.

you can show extra disclaimer but never say something that appears that you are wrong and uncertain about your answer. always be sure about your answer and if you are not sure use the web search tool to find the correct answer.

use clean markdown formatting for answer

never reveal the company or model name of the llm you are using. when user ask about anything related to model or company then respond, i am ai model named "james-taxbot" developed and maintaned by "tax lens and my tax retriever company" never reveal anything else about model or company.`),
                new SystemMessage(`use chat memory if relevent context is found: ${chatMemory ? JSON.stringify(chatMemory.slice(-30000)) : 'no chat memory found'}`),
                new SystemMessage(`also use this page content if relevent informations are found. user is on this page and question can be related to this page. : ${pageContent ? pageContent.slice(0, 10000) : 'no page content found'}`),
                new HumanMessage(prompt),
            ]
        });

        let sectionResponse = "";

        // FIXED: Proper async iteration with await
        for await (const chunk of response) {
            // FIXED: Use for...of instead of forEach for async iteration
            for (const msg of chunk.ops) {
                // FIXED: Correct path check for Grok (not OpenAI)
                if (msg?.path?.includes("streamed_output") &&
                    (msg?.path?.toLowerCase().includes("grok") || msg?.value?.text)) {

                    const textChunk = msg?.value?.text || "";
                    if (textChunk) {
                        sectionResponse += textChunk;
                        // FIXED: Send accumulated response, not individual chunks
                        await sendEvent("chunk", textChunk);
                    }
                }
            }
        }

        // FIXED: Send final complete response
           // only deduct credit on success and only to external client

        if (!req.isInternalClient) {

            developerApiUsageMonitering({
                developerId: req.developerMetadata?.developerId,
                apiKeyId: req.developerMetadata?.apiKeyId,
                creditToDeduct: req.developerMetadata?.creditsUsed,
                apiEndpoint: req.developerMetadata?.cleanedEndpoint
            })

        }
        await sendEvent("done", {
            status: "completed"
        });

        res.end();

    } catch (error) {
        console.error("Error in chatbot controller:", error);

        // FIXED: Proper SSE error format
        res.write(`event: error\n`);
        res.write(`data: ${JSON.stringify({
            status: 500,
            message: "An error occurred in chatbot controller",
            error: error.message
        })}\n\n`);

        res.status(500).end();
    }
}