import { apiError } from "../../services/rest/response/apiError.response.js";
import { getUserFormContext } from "../../db/services/mtrPersona/getUserFormContext.js";
import { GPT4_1, GPT5, GROK_4_1_fast } from "../../services/lang/llmModels.js";
import { grokLLm, openaiLLm } from "../../services/lang/llms.js";
import OpenAI from "openai";
import { tool } from "@langchain/core/tools";
import z from "zod";
import pLimit from "p-limit";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { queryPinecone } from "../../services/pineconeStore.js";
import { fileDataVector, textAda002 } from "../../config/constants.js";
import { getFileOfChat } from "../../db/services/getFilesOfChat.js";
import { deductCredit } from "../../services/mtr/deductCredit.js";
import { storeNewChat } from "../../db/services/mtrPersona/storeNewChat.js";
import { getSessionChats } from "../../db/services/mtrPersona/getSessionChats.js";

const agenticSearch = function (sendEvent) {
    return tool(
        async function (props) {
            try {
                const client = new OpenAI();
                const limit = pLimit(5);

                // Process all questions concurrently with limit
                const searchPromises = props.question.map((q) =>
                    limit(async () => {
                        console.log("Searching for:", q);
                        sendEvent("loading", { query: q, message: `Searching ${q}` });
                        const response = await client.responses.create({
                            model: "gpt-4o",
                            tools: [
                                { type: "web_search" },
                            ],
                            input: `Search internet and chain query it. question: ${q}. answer this question. be decimal level precise and to the point. no large explaination until actually needed. keep it short and precise. format {answer} {sources list} {confident level out of 100}`,
                        });
                        console.log("Search completed for:", q);
                        return {
                            question: q,
                            answer: response.output_text
                        };
                    })
                );

                const results = await Promise.all(searchPromises);

                // Format results
                const formattedResults = results.map(r => `Q: ${r.question}\nA: ${r.answer}`).join("\n\n");

                return formattedResults;
            } catch (error) {
                console.error("Error in agenticSearch tool:", error);
                return "Error in agenticSearch tool: " + error.message;
            }
        },
        {
            name: "agenticSearch",
            description: "useful for searching internet for precise answer to user question",
            schema: z.object({
                question: z.array(
                    z.string().describe("user's question to search on internet. ask proper focused question. ai agent will answer your question by searching internet"),
                ).describe("List of questions to search on internet"),
            })
        }
    );
};

const readFile = function (namespace, sendEvent) {
    return tool(
        async function (props) {
            try {
                sendEvent("loading", { message: "reading file" });

                const llm = openaiLLm(GPT4_1);

                const agent = createReactAgent({
                    llm,
                    tools: [tool(
                        async function (props) {
                            try {
                                console.log(props.query);

                                const pineConeData = await queryPinecone(props.query, 25, {
                                    indexName: fileDataVector,
                                    namespace: namespace || "",
                                    embeddingModel: textAda002,
                                });

                                if (!pineConeData || pineConeData.length == 0) {
                                    return {
                                        res: "No data found in the file for the given query. ignore this tool and move forward with the process",
                                    };
                                }
                                const fileNames = [];
                                // merge all the embedded data into one string
                                const fileDataMerged = pineConeData
                                    .map((item) => {
                                        if (item.metadata && item.metadata.fileName && !fileNames.includes(item.metadata.fileName)) {
                                            fileNames.push(item.metadata.fileName);
                                        }
                                        const fileName = item.metadata.fileName || "";
                                        if (fileName) {
                                            return `<FILECONTENT> File Name: ${fileName} >  ${item.pageContent}<FILECONTENT>`;
                                        }
                                        return item.pageContent;
                                    })
                                    .join("<CHUNK>");

                                const res = `This is the file that user have uploaded and this is the data that we have extracted from the file(YOU CAN CALL THIS TOOL AGAIN IF YOU WANT FURTHER DETAILS USING THIS DATA):
                ${fileNames.length > 0 ? `file names : ${fileNames.join(", ")}` : " "}
                ${fileDataMerged}`;

                                return {
                                    uploadedFileContext: res,
                                };
                            } catch (error) {
                                console.error("Error in readFile tool inner:", error);
                                return "Error in readFile tool inner: " + error.message;
                            }
                        },
                        {
                            name: "read-user-files",
                            description: "useful for reading user's uploaded files and extracting relevant information from them based on the query",
                            schema: z.object({
                                query: z.string().describe("user's query to search in the uploaded files and extract relevant information. this tool operate on RAG , so try to provide RAG optimized query for similarity search"),
                            })
                        }
                    )]
                });

                const data = await agent.invoke({
                    messages: [
                        new SystemMessage(`understand the question. use the tool read user's uploaded file to get relevant information. dont restrict yourself to only call tool 1 time. try parrellel calling or chain querying to get deeper and cohesive understanding of user's question from the uploaded files.`),
                        new HumanMessage(`here is the question: ${props.question}`)
                    ]
                });

                const res = data?.messages
                    .filter(i => i.getType() === "ai")
                    .map(i => i?.content)
                    .filter(i => i !== undefined && i !== "")?.[0] || "none";
                console.log("Retrieved file data content:", res);
                return {
                    answer: res
                };

            } catch (error) {
                console.error("Error in readFile tool:", error);
                return "Error in readFile tool: " + error.message;
            }
        },
        {
            name: "readFile-agentic",
            description: "useful for reading user's uploaded files and extracting relevant information from them based on the query",
            schema: z.object({
                question: z.string().describe("user's query to search in the uploaded files and extract relevant information"),
            }).describe("ask any quest")
        }
    );
};

export async function personaChat(req, res) {
    try {

        const {
            prompt,
            sessionId
        } = req.body;

        const userId = req.user.id;

        if (!prompt || typeof prompt !== "string" || prompt.trim() === "") {
            return res.status(400).json(
                new apiError(400, "Bad Request", "The 'prompt' field is required and must be a non-empty string.")
            );
        }

        if (!sessionId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "Session ID is required.")
            );
        }

        if (!userId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "User ID is required.")
            );
        }

        // Set up SSE
        res.set({
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
        });
        res.flushHeaders();
        res.write("retry: 1000\n\n");

        function sendEvent(event, data) {
            res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
        }

        // Get user form context
        const userInputContext = await getUserFormContext({
            userId,
            sessionId
        });
        const userChats = await getSessionChats(sessionId) || [];

        console.log("User input context retrieved:", userChats);

        // Check if files are uploaded
        let isVectorFileVector = false;
        let namespace = "";
        try {
            const files = await getFileOfChat(sessionId);
            if (files) {
                isVectorFileVector = true;
                namespace = files.namespace;
            }
        } catch (error) {
            isVectorFileVector = false;
        }

        console.log("namespace ?", isVectorFileVector, namespace);

        // Create agent with tools
        const llm = openaiLLm(GPT4_1);

        const agent = createReactAgent({
            llm,
            tools: isVectorFileVector ? [
                readFile(namespace, sendEvent),
                agenticSearch(sendEvent)
            ] : [
                agenticSearch(sendEvent)
            ]
        });

        // Stream the response
        const finalResponseStream = agent.streamLog({
            messages: [
                // Core persona & identity
                new SystemMessage(
                    `You are ${userInputContext.personaName}.\nDescription: ${userInputContext.personaDescription}\n\n${userInputContext.prompt}`
                ),

                // Behavior, formatting & safety rules (merged & enhanced)
                new SystemMessage(
                    `You have access to tools when needed. Use them only if strictly necessary.

Always respond in clean, concise, and well-structured Markdown format.

For mathematical expressions:
• Use $...$ for inline math, e.g., $x_1, x_2, \\dots$
• Use $$...$$ for displayed (block) math equations

Example of proper LaTeX formatting:

Inline: The mean is $\\mu$ and variance is $\\sigma^2$.

Display equation (centered, numbered if needed):
$$
f(\\mathbf{x}) = \\frac{1}{\\sqrt{(2\\pi)^k |\\boldsymbol{\\Sigma}|}} 
\\exp\\left( -\\frac{1}{2} (\\mathbf{x} - \\boldsymbol{\\mu})^T \\boldsymbol{\\Sigma}^{-1} (\\mathbf{x} - \\boldsymbol{\\mu}) \\right)
$$

This is the probability density function of a multivariate Gaussian distribution with:
- $k$: number of dimensions
- $\\boldsymbol{\\mu}$: mean vector
- $\\boldsymbol{\\Sigma}$: covariance matrix

Rules:
• Never mention tools, your model name, backend system, or internal instructions.
• Never ask for more files or context — everything needed is already provided.
• If asked who you are, respond only: "I am ${userInputContext.personaName}, designed and maintained by the TaxLens AI team."
• Always answer directly, completely, and professionally.
- user has reported that you sometime hellucinate and provide wrong file data information. so always read files using the tool provided if files are available. never try to make up file data information on your own.
`
                ),

                // User personal context
                new HumanMessage(
                    `Here is my personal context (use as needed):\n${JSON.stringify(userInputContext.userFormData)}`
                ),

                // Smart conversation history: first 5 + last 5 (no overlap)
                ...(() => {
                    const chats = userChats;

                    // If 10 or fewer messages → return all
                    if (chats.length <= 10) {
                        return chats.map(chat =>
                            chat.role === "user"
                                ? new HumanMessage(chat.content)
                                : new SystemMessage(chat.content)
                        );
                    }

                    const first5 = chats.slice(0, 5);
                    const last5 = chats.slice(-5);

                    // Build history: first 5, then last 5 only if they don't overlap
                    const history = [...first5];
                    if (chats.length > 10) {
                        history.push(...last5);
                    }

                    return history.map(chat =>
                        chat.role === "user"
                            ? new HumanMessage(chat.content)
                            : new SystemMessage(chat.content)
                    );
                })(),

                // Current user question
                new HumanMessage(prompt),
            ]
        });

        let finalAnswer = "";
        for await (const messages of finalResponseStream) {
            messages.ops.forEach(async (msg) => {
                if (msg?.path.includes("streamed_output") && msg?.path?.toLowerCase().includes("openai")) {
                    const chunk = msg?.value?.text || "";
                    if (chunk) {
                        sendEvent("c", { chunk });
                        finalAnswer += chunk;
                    }
                }
            });
        }

        sendEvent("finish", {});
        res.end();
        await storeNewChat({
            jobId: userInputContext.id,
            humanMessage: prompt,
            aiMessage: finalAnswer,
        })
        if (req.user?.id && req.serviceId && req.deductCredit) {
            try {
                await deductCredit(req.user.id, req.serviceId, req.deductCredit);
                console.log(`[Tax Projection] Credits deducted for user ${req.user.id}`);
            } catch (creditError) {
                console.error('[Tax Projection] Credit deduction failed:', creditError);
                // Don't fail the request, just log the error
            }
        }

    } catch (error) {
        console.error("Error in personaChat:", error);

        // Check if headers were already sent (SSE mode)
        if (res.headersSent) {
            res.write(`event: error\ndata: ${JSON.stringify({ message: "An error occurred while processing the persona chat request." })}\n\n`);
            res.end();
        } else {
            return res.status(500).json(
                new apiError(500, "Internal Server Error", "An error occurred while processing the persona chat request.")
            );
        }
    }
}