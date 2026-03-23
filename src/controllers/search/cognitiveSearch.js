import pLimit from "p-limit";
import { getPromptDb } from "../../db/services/promptBuilder/getPrompt.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { openaiLLm } from "../../services/lang/llms.js";
import { GPT4o_mini } from "../../services/lang/llmModels.js";
import z from "zod";


const limit = pLimit(3)
const llm = openaiLLm(GPT4o_mini)
const llmWithStructured = llm.withStructuredOutput(z.object({
    listOfIds: z.array(z.string()).describe("List of Prompt IDs relevant to the user's search query or search prompt."),
}))

export async function cognitiveSearch(req, res) {
    try {

        const { prompt } = req.body;
        const userId = req.user.id;
        if (!prompt || typeof prompt !== "string" || prompt.trim() === "") {
            return res.status(400).json(
                new apiError(400, "Bad Request", "The 'prompt' field is required and must be a non-empty string.")
            );
        }

        if (!userId) {
            return res.status(400).json(
                new apiError(400, "Bad Request", "User ID is required.")
            );
        }

        res.set({
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
        })
        res.flushHeaders();
        res.write("retry: 1000\n\n");

        function sendData(event, data) {
            res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
        }

        const userPrompt = await getPromptDb({ userId });

        const BATCH_CONTEXT_LIMIT = 5;
        // console.log("Cognitive Search - User ID:", userId, "Prompt:", userPrompt);

        const systemPrompt = `You are an advanced cognitive search AI agent. Your task is to analyze a user's search query and identify prompt IDs from a provided list that are most relevant based on cognitive and semantic matching.

Key guidelines:
- Focus on intent, context, meaning, and thematic similarity between the search query and prompt content/title.
- Consider synonyms, related concepts, and implied meanings.
- Prioritize prompts that directly address or relate to the query's core topic.
- Be precise: include IDs that are clearly relevant, exclude those that are tangential or unrelated.
- If no prompts match closely, return an empty list rather than forcing matches.
- Analyze both the title and content for comprehensive understanding.

Return only the list of matching prompt IDs in the specified format.`;

        const batchPromises = [];
        for (let i = 0; i < userPrompt.length; i += BATCH_CONTEXT_LIMIT) {
            try {
                const batch = userPrompt.slice(i, i + BATCH_CONTEXT_LIMIT);
                batchPromises.push(limit(async () => {
                    const allPrompt = batch.map(p => `ID: ${p.id} | CONTENT: ${p.output} | title : ${p.promptName}`).join("\n");
                    console.log("Cognitive Search - Processing batch starting at:", i, "length:", batch.length);

                    const userMessage = `Search Query: ${prompt}`;
                    const messages = [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: `Here is the list of prompts with IDs:\n${allPrompt}` },
                        { role: "user", content: userMessage }
                    ];

                    const result = await llmWithStructured.invoke(messages);
                    sendData("ids", { ids: result.listOfIds });
                }));
            } catch (error) {

                console.error("Error processing batch in cognitive search:", error);
                sendData("error", { message: "Error processing batch in cognitive search." });

            }
        }

        await Promise.all(batchPromises);

        sendData("finish", {});

    } catch (error) {

        console.error("Error in cognitive search:", error);
        res.status(500).json(
            new apiError(500, "Internal Server Error", "An error occurred while processing the cognitive search request.")
        );

    }
}