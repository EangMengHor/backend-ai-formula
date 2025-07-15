import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { correctionPromptSchema, plannerAgentSchema } from "../../../../Schema.js";
import { GPT4_1, GROK_3, sonar } from "../../../lang/llmModels.js";
import { grokLLm, openaiLLm, perplexityLLm } from "../../../lang/llms.js";
import { VerifySSE } from "./verifySSE.js";
import { getChatData } from "../../../../db/services/getChatData.js";
import { trimMessages } from "../../../../chatHistoryTokenLimiter.js";
import { knowledge, shortMemoryToken } from "../../../../constants.js";


async function search(content, searchItem) {
    try {
        console.log("[verifyController] Searching for:", searchItem);

        const searchLLM = perplexityLLm(sonar);

        const searchResponse = await searchLLM.invoke([
            new SystemMessage(`you are content verification agent who takes the piece of content and task to verify and then perform internet search to find the accuracy of the content for given task make sure the response length is highly summarized and concise, to the point answer on what is accurate and what is not accurate or both. No need for complete sentences, just to the point in simple plain text. No markdown format. do not completely review that rather your focus should be on 'task to verify' so be hyper focus on that task only and make sure to not give response in markdown rather 1 simple paragraph in plain text. and only answer task to verify and not the content piece. 
                    
                    1. your job is to only check the accuracy of realtime data that are mentioned in task to verify
                    2. dont pick any part which is not part of that , hyper focus on task to verify
                    3. just take the values , search on internet for same data , cross verify and respond
                    4. dont provide response rather just tell the verification result in simple plain text.
                    5. dont try to overcomplicate the response, just be to the point and simple.
                    6. dont try to add any extra information, just focus on the task to verify and content piece.
                    5.also provide 1-2 line corrections for that .
                the platform name is ARX so dont be confused with name ARX.

                your answer should be like there is no verification for that or no verification needed , just understand the content and task and pick the values for that task and search on internet and verify the data and then respond with the verification result in simple plain text.

                dont include citations text like [1] , [2] etc. this is not needed.
                `),
            new HumanMessage(`this is the content piece you have to verify : ${content} || this is the task to verify : ${searchItem}`),
        ]);

        console.log("[verifyController] Search response:", searchResponse);
        const citationMetadata = searchResponse.additional_kwargs.citations || [];

        return {
            response: searchResponse?.content || "No data",
            citations: citationMetadata
        }
    } catch (error) {
        console.error("Error during search:", error);
        throw new Error("Search failed");
    }

}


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
        const response = await Promise.race([
            plannerAgentWithStructuredResponse.invoke([
                new SystemMessage(`you will be given content, there can be realtime data, analysis etc.so analyze them and dynamically generate the plan to verify and suggestion on that content.`),
                new HumanMessage(`here is content to verify and suggest: ${content} , only generate max 6 tasks to verify minimum 2 task are required`),
                new SystemMessage(`make sure not to over compicate the plan and keep it simple and effective.`),
                new SystemMessage(`${isRealtime ? "this content includes realtime data, so make sure to verify the data accuracy and suggest accordingly." : "-"}`),
                new SystemMessage(`
    When generating the verification plan, follow these rules:

                1. For each task, decide if it requires real - time internet data(e.g.current prices, latest news, recent financial reports).
    2. If it does, append "<search>" at the END of that item.This is mandatory.
    3. If it does NOT, do NOT append "<search>".

    Structure your response as:
            thingsToVerify: [
                "Task description <search>", // if real-time data needed
                "Task description", // if not
            ]

            Examples:
            - "Check today's BTC/USD price <search>"
                - "Verify Tesla's mission statement"(no search)
                    `),
                new SystemMessage(`
    Do not forget: "<search>" is used to signal real - time data needs.At least one item must include "<search>" if real - time data is suspected.
    make sure to gather < search > in intial steps so next steps can use them
                `),
                new SystemMessage(`< knowledge > ${knowledge} <knowledge> this are the frameworks and formulas catelog that we have access of ,the whole point of this context is because you should not put this frameworks into web search and just do normal check and overall platform name is ARX so dont be confused for that.`),
                new HumanMessage(`this is Chat Memory : ${shrinkedChatHistory} nothing to verify from this memory , this is just for context.`),
            ]),
            new Promise((_, reject) => setTimeout(() => reject(new Error("LLM Timeout")), 15000))
        ]);


        console.log("Planner Agent Response:", response);

        await verifySSE.sentPlain({
            id: `${sessionId}-planning`,
            text: [
                ...(response.thingsToVerify.map((item, index) => ({ idx: index, task: item.replaceAll('<search>', '') })) || [])
            ]
        });
        await verifySSE.finishEventId(sessionId + "-planning");

        let processedItems = 0;

        let verificationBlock = [];

        for (const item of response.thingsToVerify) {
            await verifySSE.startingIndex(processedItems);
            const isSearchRequired = item.includes("<search>");
            let verification = "";
            const task = item.replaceAll('<search>', '').trim();
            if (isSearchRequired) {
                await verifySSE.startingSearch(processedItems);
                console.log("[verifyController] Starting search for item:", item);
                const searchResponse = await search(content, task);
                console.log("[verifyController] Search completed for item:", item, "result", searchResponse);
                verification = searchResponse.response;
                await verifySSE.searchFinish(processedItems, searchResponse.citations);
            }
            else {
                const generalVerification = await llm.invoke([
                    new SystemMessage(`you are a content verification agent who takes the piece of content and task to verify and then perform verification to find the accuracy of the content for given task make sure the response length is highly summarized and concise, to the point answer on what is accurate and what is not accurate or both. No need for complete sentences, just to the point in simple plain text. No markdown format. do not completely review that rather your focus should be on 'task to verify' so be hyper focus on that task only and make sure to not give response in markdown rather 1 simple paragraph in plain text. and only answer task to verify and not the content piece.`),
                    new HumanMessage(`this is the content piece you have to verify : ${content} || this is the task to verify : ${task.trim()}`),
                    new SystemMessage(`make sure to not overcomplicate the response, just be to the point and simple. dont try to add any extra information, just focus on the task to verify and content piece.`),
                    new SystemMessage(`${knowledge} this are the frameworks and formulas catelog that we have access of , just do normal check and overall platform name is ARX so dont be confused for that. so apply them when needed.`),
                ])
                console.log("[verifyController] General verification response:", generalVerification);
                verification = generalVerification.content || "No data";

            }
            await verifySSE.completeText({
                id: processedItems,
                text: verification || "No verification found."
            })
            verificationBlock.push(verification ? `Task ${task} : Verification : ${verification}` : "No verification found.");
            processedItems++;
        }

        await verifySSE.starterEvent({
            id: sessionId + "-corrections",
            message: "Checking For Corrections"
        })

        // correction prompt generation 

        const correctionPromptWithStructuredResponse = llm.withStructuredOutput(correctionPromptSchema, {
            strict: true,
        })

        const correctionResponse = await correctionPromptWithStructuredResponse.invoke([
            new SystemMessage(`you are a content correction agent who takes the piece of content and task to verify and then perform verification to find the accuracy of the content for given task make sure to generate the correction prompt if needed.`),
            new HumanMessage(`this is the content piece you have to verify : ${content} || this is the task to verify : ${verificationBlock.join('\n')}`),
            new SystemMessage(`make sure to not overcomplicate the response, just be to the point and simple. dont try to add any extra information, just focus on the task to verify and content piece.`),
            new SystemMessage(`Chat memory : ${shrinkedChatHistory}`),
            new SystemMessage(`${knowledge} this are the frameworks and formulas catelog that we have access of , just do normal check and overall platform name is ARX so dont be confused for that. so apply them when needed.`),
        ])

        console.log("[verifyController] Correction response:", correctionResponse);
        await verifySSE.isCorrectionNeeded({
            correctionPrompt: correctionResponse?.correctionPrompt?.trim() || "No correction prompt generated.",
            isNeeded: correctionResponse.isCorrectionPromptNeeded || false
        })
        await verifySSE.finishEventId(sessionId + "-corrections");
        await verifySSE.starterEvent({
            id: sessionId + "-end",
            message: "Verification Completed"
        })
        await verifySSE.finishEventId(sessionId + "-end");
        // temporary
        if (!res.headersSent) {
            res.end();
        }
    } catch (error) {
        console.error("Error in verifyController:", error);
        if (!res.headersSent) {
            res.status(500).send("Internal Server Error");
        }
        return;
    }
}