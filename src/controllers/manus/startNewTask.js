import z from "zod";
import { getFilesBySessionId } from "../../db/services/manus/getFilesBySessionId.js";
import { getTaskBySessionId } from "../../db/services/manus/getTaskBySessionId.js";
import { storeNewTask } from "../../db/services/manus/storeNewTask.js";
import { GPT4_1 } from "../../services/lang/llmModels.js";
import { openaiLLm } from "../../services/lang/llms.js";
import { createNewTask } from "../../services/manus/index.js";
import { apiError } from "../../services/rest/response/apiError.response.js";
import { apiResponse } from "../../services/rest/response/apiResponse.response.js";
import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import { updateTaskId } from "../../db/services/manus/updateTaskId.js";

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

I am providing you with a list of APIs that you need to understand and apply across all apps. These APIs enable the integration of a multi-agent AI system into each of our website applications. Apply this mechanism correctly to every app (if multiple, apply to each one). Each job takes around 10-15 minutes, so adjust the UI accordingly (e.g., show progress indicators or loading states). The API workflow is as follows: 

1. Hard-coded login API: 
   - Call the login API when the user lands on the app page to establish a logged-in session. 
   - Use hard-coded credentials to obtain access token, refresh token, and user ID. 
   - Persist access token, refresh token, and user ID in localStorage. 

2. Create new session API: 
   - After login, call the create-new-session API. 
   - Provide prompt and user ID in the request. 
   - This creates a new AI session, allowing subsequent calls to agentic chat or document upload APIs. 

3. Main interaction APIs (dynamic): 
   - Vectorize selected file API (only if files are uploaded). 
   - Start agentic chat API. 
   - Call vectorization first if files are available and the app supports file upload. 
   - If no files, directly call the agentic chat API with the prompt. 

Steps 1 and 2 are mostly static. Step 3 is dynamic, so analyze each project carefully: 
   - Check if the app/service has a file upload feature. If yes, implement file vectorization API. If no, completely skip file-related APIs. 
   - Determine how prompts are handled: 
     - If the app allows users to enter prompts manually, pass the user input directly to the API. 
     - If the app is simple/pre-built (user selects configuration or clicks a button without manual prompt input), create predefined prompts based on user selections or use static prompts. 
     - For multiple services with static forms: generate dynamic prompts from form inputs. 
     - For highly static services: hardcode the prompt. 
   - When the user activates the service, automatically populate and send the appropriate prompt to the API. 

Implement an authentication wrapper: 
   - All APIs after login require Authorization header: Bearer <access_token>. 
   - If any API returns 401/402 (expired token), automatically call the login API again to refresh tokens, update localStorage, and retry the failed request. 

Login API details: 
   - Endpoint:https://socket-server-lke3f.ondigitalocean.app/api/auth/login
   - Method: POST 
   - No special headers required 
   - Request body (JSON): { "email": "testuser_1748679648640", "password": "password123" } 
   - Successful response example: { "statuscode": 200, "message": "Login successful, tokens generated successfully", "data": { "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6...asdaswqc1", "refreshToken": "eyJhb...asd", "user": { "id": "63d71cbe-c9b3-4c39-b9da-a2a91ad94e05", "email": "testuser_1748679648640", ... } }, "success": true } 

Persist access token so it can be used in bearer token in authentication header and also userId for some apis into local storage. Also i want you to create auth wrapper where you wrap the api call inside that wrapper so if api return 401 or 402 then wrapper must recall the login api, store new token and then retry the api call so access token is fresh. After that move to 2nd api. When user want to use ai service we must have session created that means to call vectorization api and agentic chat api you must call this first. For that you need to use uuid if possible download the uuid v4 or generate the uuid with vanilla JS after that persist that session id which links all files (if any) and prompt and response together. 

API endpoint: https://socket-server-lke3f.ondigitalocean.app/webhook/create-new-chat 
POST request 
Request body: { "prompt": "asd", "userId": "63d71cbe-c9b3-4c39-b9da-a2a91ad94e05" } <sessionid that you generated, this is just example> 

Response: [ { "id": 5263, "userid": "63d71cbe-c9b3-4c39-b9da-a2a91ad94e05", "chatname": "Random Input Query", "sessionid": "3b6c45c7-5e35-4eef-8b50-7f2709ef7f72", "created_at": "2026-01-01T11:26:52.597027", "isExploited": false, "exploitationCount": 0, "options": {} } ] 

After this you can continue to vectorization api. 

3. Vectorization file api: use this api before chat api and after session creation api. 
https://socket-server-lke3f.ondigitalocean.app/webhook/vectorize-documents 
POST request 
This api dont need JSON body it requires form data object which has 3 fields 
First one is hard coded text field 1. type = "chat" 
Second - text 2. sessionId: that you generated in frontend 
Third - file binary 3. data: file must be here 
If example data: (binary) sessionId: 3b6c45c7-5e35-4eef-8b50-7f2709ef7f72 type: chat 
- only PDF file, word , text file allowed . no image ,video. 
4. Chat api endpoint: https://socket-server-lke3f.ondigitalocean.app/api/core/chating 
POST api. This is SSE api that means it will stream the events, this is not normal REST api. 
Request body: { "prompt": "check this document\n", "sessionId": "3b6c45c7-5e35-4eef-8b50-7f2709ef7f72", "mode": "quick", "isSwarm": true, "swarmIds": [], "isAutoSwarm": true, "workflowId": null, "collectionIds": [], "intentModel": [], "persistantAgent": [] } 

Only focus on first 2 fields which is prompt and sessionId, everything else will be exact hard coding of example provided above. 

Response events will be: 
retry: 5000 
event: conversationId data: {"cid":"f2e7720a-7644-4726-ae0c-63021d62ee45","conversationId":"f2e7720a-7644-4726-ae0c-63021d62ee45"} 
event: loadingStatus data: {"cid":"f2e7720a-7644-4726-ae0c-63021d62ee45","status":"Waking Agents"} 
event: swarmId data: {"cid":"f2e7720a-7644-4726-ae0c-63021d62ee45","swarmId":43156} 
event: ping data: {"cid":"f2e7720a-7644-4726-ae0c-63021d62ee45","ts":1767274547096} 
event: finalResponse data: {"cid":"f2e7720a-7644-4726-ae0c-63021d62ee45","content":""} 

----

in this events finalResponse event is token of the response that means you will have multiple finalResponse with 1 word or Token

you need to handle that case in frontend and token by token merge it and show the streaming answer to user.

example handler look like this for this : 
       const reader = response.body.getReader();
      const processStream = async () => {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const parts = buffer.split("\n\n");
            buffer = parts.pop();

            for (const part of parts) {
              if (!part.trim()) continue;

              const lines = part.split("\n");
              let eventType = "message";
              let dataStr = "";

              for (const line of lines) {
                if (line.startsWith("event:"))
                  eventType = line.replace("event:", "").trim();
                else if (line.startsWith("data:"))
                  dataStr += line.replace("data:", "").trim();
              }

              let data = {};
              try {
                data = JSON.parse(dataStr);
              } catch {
                data = { content: dataStr };
              }

              handleEvents({ type: eventType, ...data });
            }
          }
        };


Description: most important ones are loadingStatus, swarmId and finalResponse. Loading status is stringified version of current status. SwarmId indicates that agent is completed. FinalResponse is stream of tokens from ai where agent is streaming the response so create logic where you capture all the events from finalResponse event and show the merged view of response to user. 

For Swarm ID:
since this is multi agent system we spin multiple agent and swarmId can be used to fetch the detail of agent , goal of agent , response of agent , interaction with other agent of agent.

here is api if you need to do that.

API : https://socket-server-lke3f.ondigitalocean.app/webhook/get-persona-response
POST request 
Request Body: {
    "id": Integer
}
Example Request Body : 
{
    "id": 43329
}

Response Fromat
{
    "id": 43329,
    "created_at": "2026-01-07T08:53:48.193077+00:00",
    "personaId": "2",
    "goal": "Collaborate directly with Neo by participating in the interactive team session, providing tactical input and feedback. Use the ARCS framework to enhance the strategic plan through active communication, leveraging her technical analysis skills and securing information flow with Neo.",
    "output": "\n    <|agent|> \n    <|title| Trinity <|title|>\n    <|goal| Collaborate directly goals <|goal|>\n    <|team| \"Neo\" <|team|>\n    hi i am ai agent.   <|end|>\n    ",
    "nextNode": [],
    "conversationIdentifier": -1,
    "sessionId": "a157d03b-fe89-4f13-850c-b6e4731404da"
}
output field includes title of agent(name) , goal , other agent and actual response. 

so create string parser for that.

---- end of swarm ID

Flow of api call 
1. login api 
2. create new session when user change the service or open the new service 
3. call vectorize file api when user drag and drop the file 
4. if no file upload feature then call chat api 
5. if files are uploaded then call chat api 

Make sure this when using vectorize file api - you must not call vectorize file api at once, if user upload more than 1 file then you are allowed to only call the api for first document and after that document is done then only call api for 2nd file. So each file will be uploaded sequentially one by one. Not all in parallel. When uploading the file sessionId will be same one for one service. That means user is using the app and uploaded 3-4 file then all the files will fall into 1 sessionid (until user change the service /app completely) so dont generate new sessionId for each file if user bunch upload the file.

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


