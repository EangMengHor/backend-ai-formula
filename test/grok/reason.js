import { getUserFormContext } from "../../src/db/services/mtrPersona/getUserFormContext.js";
import { GPT4_1 } from "../../src/services/lang/llmModels.js";
import { openaiLLm } from "../../src/services/lang/llms.js";
import OpenAI from "openai";

import { tool } from "@langchain/core/tools";
import z from "zod";
import pLimit from "p-limit";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { queryPinecone } from "../../src/services/pineconeStore.js";
import { fileDataVector, textAda002 } from "../../src/config/constants.js";
import { getFileOfChat } from "../../src/db/services/getFilesOfChat.js";

const agenticSearch = tool(
    async function (props) {
        try {
            const client = new OpenAI();
            const limit = pLimit(5);

            // Process all questions concurrently with limit
            const searchPromises = props.question.map((q) =>
                limit(async () => {
                    console.log("Searching for:", q);
                    const response = await client.responses.create({
                        model: "gpt-4o",
                        tools: [
                            { type: "web_search" },
                        ],
                        input: `Search internet and chain query it. question: ${q}. answer this question. be decimal level precise and to the point. no large explaination until actually needed. keep it short and precise.`,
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
)

const readFile = function (namespace) {
    return tool(
        async function (props) {
            try {

                const llm = openaiLLm(GPT4_1)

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
                                })

                                if (!pineConeData || pineConeData.length == 0) {
                                    return {
                                        res: "No data found in the file for the given query. ignore this tool and move forward with the process",
                                    };
                                }
                                const fileNames = []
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
                })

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
    )
}
async function a() {
    try {

        const {
            prompt,
            sessionId
        } = {
            prompt: "what is your persona? ",
            sessionId: "1f532a34-5e4d-4b85-a357-0b22280cbb84"
        }

        const userInputContext = await getUserFormContext({
            userId: "35d2a18b-a534-46fe-8117-e80bb806cfe4",
            sessionId
        })

        let isVectorFileVector = false
        let namespace = ""
        try {
            const files = await getFileOfChat(sessionId)
            if (files) {
                isVectorFileVector = true;
                namespace = files.namespace
            }
        } catch (error) {
            isVectorFileVector = false
        }

        console.log("namespace ?", isVectorFileVector, namespace);


        const llm = openaiLLm(GPT4_1)

        const agent = createReactAgent({
            llm,
            tools: isVectorFileVector ? [
                readFile(namespace),
                agenticSearch
            ] : [
                agenticSearch
            ]
        })
        let sectionResponse = "\n\n"; // only this section

        const finalResponseStream = agent.streamLog({
            messages: [
                new SystemMessage(`you are ${userInputContext.personaName} | Description: ${userInputContext.personaDescription}`),
                new SystemMessage(`persona prompt : ${userInputContext.prompt}`),
                new SystemMessage(`you have tool(s). use them wisely and answer the user's question in very clean markdown format.`),
                new HumanMessage(`here are some of my person context for answer ,use it as needed : ${JSON.stringify(userInputContext.userFormData)}`),
                new HumanMessage(`here is the question: ${prompt}. `),
            ]
        });

        let mergedRes
        for await (const messages of finalResponseStream) {
            messages.ops.forEach(async (msg) => {
                if (msg?.path.includes("streamed_output") && msg?.path?.toLowerCase().includes("openai")) {
                    sectionResponse += msg?.value?.text || "";
                    mergedRes += msg?.value?.text || "";
                }
            });
        }

    } catch (error) {
        console.error("Error in personaChat:", error);
    }
}
a();


// agenticSearch.invoke({
//         question: ["tesla stock price", "apple stock price"]
//     }).then(result => {
//         console.log("Final Results:\n", result);
//     }).catch(error => {
//         console.error("Error:", error);
//     });

// readFile("52j6yakqt4").call({
//     question: "student id of the uploaded file"
// })