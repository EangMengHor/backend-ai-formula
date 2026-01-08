import z from "zod";
import { getFilesBySessionId } from "../../../../db/services/manus/getFilesBySessionId.js";
import { getTaskBySessionId } from "../../../../db/services/manus/getTaskBySessionId.js";
import { storeNewTask } from "../../../../db/services/manus/storeNewTask.js";
import { GPT4_1 } from "../../../lang/llmModels.js";
import { openaiLLm } from "../../../lang/llms.js";
import { createNewTask } from "../../../manus/index.js";
import { apiError } from "../../response/apiError.response.js";
import { apiResponse } from "../../response/apiResponse.response.js";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { updateTaskId } from "../../../../db/services/manus/updateTaskId.js";

const aiModelAPIs = `
    - only use if i requested ai related features. i have gave you api keys for openai , claude and grok. 

    - in my above instructions if i have requested ai models then use the "api-keys.txt" file where i pasted api keys for all 3 llm models.

    format of that file is something like this

    OPENAI_API_KEY=sk-proj-abc
    ClAUDE_API_KEY=sk-ant-api03-abc
    GROK_API_KEY=xai-abc

    read actual file for actual key and never include the api keys in your response. only inside code blocks when needed.
`


const platformAPIInstruction = `

i above instruction if i have specify "Multi agent api" or "platform API" then follow this apis below to create multi agent based application/website.

i am providing list of apis that enables multi agent ai capabilities.

read file "multi-agent-platform-api.txt" which has list of api and description on how to use them in app. 

only use them when
1. i have specifically told you to add the multi agent api or platform api feature or in my instruction.
2. when we are creating website
`

const websiteInstruction = `If I am working on website development and looking for a website, we only generate a Next.js and pnpm-based codebase. So, create the codebase using Next.js and pnpm only. 
websites that are not allowed
1. for backend express JS is not allowed
2. for frontend react js is not allowed

- only use Next.js and pnpm for website related tasks. because deployment service only support next.js only.

You must also make the website previewable. That means, for any website you create or modify, you must generate a preview link where I can see the live working result.

At the end of every response, include this text:

<preview_link>
https://3000-abc.us2.manus.computer
</preview_link>
preview link is development server link where you run the website and provide preview link in something.region.manus.computer format.
The actual link must be wrapped in <preview_link>...</preview_link> tags.

This applies to all further changes I may ask for. You must provide an updated preview link at the end of every response.

For website codebases, provide a zip file of the website. Make sure the zip file name includes the prefix "WEBSITE_CODE_" followed by a relevant name.

Example: "WEBSITE_CODE_legal-ai-agent.zip"

Terms to remember before using the "WEBSITE_CODE_" prefix in the zip file name:
1. Only include "WEBSITE_CODE_" for websites built with Next.js and pnpm.
2. Do not include "WEBSITE_CODE_" for any other codebase or file.
3. Always include the preview link in <preview_link>...</preview_link> tags at the end of your response.
4. properly test the application before delivering and especially functional part.
5. when i mention "publish button" "download website code button" etc. then provide <preview_link> and website code with "WEBSITE_CODE_" prefixed file name with actual zip file code.
6. when i ask for changes in website then perform the code changes, make sure it is working code and then provide updated <preview_link> where new code is running and zip file with "WEBSITE_CODE_" prefixed file name. 
7. dont show any management UI related stuff for example : "manus-webdev://something".
`

const generalPrompt = `

never add watermark of manus AI in reports ,presentation, websites etc. like made by or prepared by manus AI.

`
export async function startNewTask(req, res) {
    try {

        const { sessionId, prompt, prevPrompts } = req.body;
        const userId = req.user.id;



        if (!sessionId) {
            return res.status(400).json(
                new apiError(400, 'sessionId is required.')
            );
        }

        if (!userId) {
            return res.status(401).json(
                new apiError(401, 'Unauthorized: User ID is missing.')
            );
        }

        if (prevPrompts && !prevPrompts.every(p => typeof p === "string")) {
            return res.status(400).json(
                new apiError(400, 'Each prevPrompt must be a string.')
            );
        }

        let refinedPrevPrompts = prevPrompts.map((p, index) => {
            if (p.length > 5000) {
                return `${p.slice(0, 3000)} ... [collapsed ${p.length - 5000} characters] ...${p.slice(-2000)}`
            }
        })

        if (refinedPrevPrompts.length > 5) {
            // trim down to first 5 and last 3
            refinedPrevPrompts = [
                ...refinedPrevPrompts.slice(0, 5),
                ...refinedPrevPrompts.slice(-3)
            ]
        }

        const validIntent = [
            {
                category: "website",
                desc: "select this when user is trying to work on topic of website. if recent prompt show direct or indirect intent then select this."
            },
            {
                category: "other",
                desc: "when intent is not categorizable under any other intent, select this. or just general questions."
            }
        ]

        const llm = openaiLLm(GPT4_1)
        const llmWithResponse = llm.withStructuredOutput(z.object({
            intent: z.array(z.enum(validIntent.map(i => i.category)).describe("understand user's prompt and tell what is the intent of the user "))
        }))

        const intentRes = await llmWithResponse.invoke([
            new SystemMessage(`you are category finder agent , which takes list of category and return the most relevant category. you will be provided list of user's prompt and you need to categorize that whole conversation in most lean category list.`),
            new HumanMessage(`here are list of conversations,and help me categorize this into one or more categories, focus on most recent prompt :  conversation History(just for context , category selection influence : 20% ) :  ${refinedPrevPrompts.map((p, i) => `\n\nprompt ${i + 1} : ${p}`).join("\n")}

            || Most Recent Prompt (category selection influence : 80%): ${prompt}
            -- the most recent one can be simple change on existing context. like "make this more clean" so in this case also you must select "website" since conversation is still in direction of website generation, modification and development.
\n\nlist of categories : ${validIntent.map(i => `\n\ncategory : ${i.category} \n description : ${i.desc}`).join("\n")}
\n\nrespond in json format like this : { "intent": ["category1","category2" ...] } | answer : `)
        ])

        console.log("Intent detection response:", intentRes);

        const files = await getFilesBySessionId(sessionId);
        const fileObject = [];

        for (const file of files) {
            fileObject.push({
                file_id: file.fileId,
                filename: file.fileName
            });
        }

        // add additional files when website intent is detected
        if (intentRes.intent.includes("website")) {
            console.log(`[added files] because of detected intent : ${intentRes.intent}`);
            fileObject.push({
                file_id: "file-bxWnXMvvK5zJtbjyeirvHg",
                filename: "api-keys.txt"
            })
            fileObject.push({
                file_id: "file-g6LTe9eKVdCro7EcKuVGBL",
                filename: "multi-agent-platform-api.txt"
            })
        }
        console.log('Files to be sent to Manus API:', fileObject);

        // check if there's an existing task for the session
        let prevTaskId = null;
        const existingSession = await getTaskBySessionId(sessionId);

        if (existingSession) {
            prevTaskId = existingSession.manus_task_id;
        }

        const completePrompt = intentRes.intent.includes("website") ? `
            ${prompt}
            ---Additional info---
            i want next.js + pnpm project. dont use express server  etc. it must be official next.js project. 
            ${generalPrompt}
            i want you to just focus on above prompt first and consider this below instruction as additional info.
            ${aiModelAPIs}
            ${platformAPIInstruction}
            ${websiteInstruction}
        ` : prompt + "---Additional info---" + generalPrompt;
        const manusTaskId = prevTaskId ? await createNewTask(completePrompt, fileObject, prevTaskId) : await createNewTask(completePrompt, fileObject);
        if (!manusTaskId) {
            throw new Error('Failed to create task in Manus API');
        }

        // Store new task or update existing task with new manusTaskId
        if (prevTaskId) {
            await updateTaskId(sessionId, manusTaskId);
        } else {
            await storeNewTask(sessionId, manusTaskId);
        }

        return res.status(200).json(
            new apiResponse(200, { taskId: manusTaskId, sessionId: sessionId }, 'New task started successfully.')
        );
    } catch (error) {
        console.error('Error starting new task:', error);
        return res.status(500).json(
            new apiError(500, null, 'Failed to start new task.' + error.message)
        )

    }
}


