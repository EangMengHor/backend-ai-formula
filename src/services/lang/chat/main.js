import { ChatOpenAI } from "@langchain/openai";
import { trimMessages } from "../../../chatHistoryTokenLimiter.js";
import { getChatData } from "../../../db/services/getchatData.js";
import envVariables from "../../../envConfig.js";
import { Annotation, StateGraph, Send } from "@langchain/langgraph";
import { openaiLLm, openRouterLLm, perplexityLLm } from "../llms.js";
import { GPTo3_mini, sonarPro, deepResearch as deepResearchModel, GPT4o_mini, GPT4o, sonar, GEMINI_2_5_Exp } from "../llmModels.js";
import { endGoalFinderAndPlanner, finalReport, getChainOfThoughtsPrompt, getNextCoTGoal, routerLLMPrompt, toolExecutionAgentPrompt, userQueryRouterPrompt } from "./SYSTEM_PROMPT.js";
import { ARX_SYSTEM_CONFIG, currDateInStr } from "../prompts/arx_system_config.js";
import { chatRouter, deepResearchOnInternet, fileDataSchema, internetSearch, test1, userQuerRouter, vectorDatabaseToolItem, vectorDatabaseToolSchema } from "../../../Schema.js";
import { tool } from "@langchain/core/tools";
import { createReactAgent, ToolNode } from "@langchain/langgraph/prebuilt";
import { queryPinecone } from "../../pineconeStore.js";
import { storeChat } from "../../../db/services/storeChats.js";
import { getFileOfChat } from "../../../db/services/getFilesOfChat.js";
import { fileDataVector, oldVector, textAda002, textLarge3 } from "../../../constants.js";


const workflowExecution = {
    endGoal: "Defined End Goal from user query",
    nextStepGoal: "Based on end goal and previously executed steps created next Goal",
    thinking: "Thinking process for the next step",
    nextResponseGeneration: "Generating response for the goal defined",
}

export async function chat(prompt, sessionId, mode, socket) {
    // shrink if tokens are too large from chat history
    const data = await getChatData(sessionId)
    const chatHistory = data.map((item) => ({
        type: item.message.type,
        message: item.message.content
    }));
    const processedChatHistory = chatHistory.reduce((acc, curr) => {
        return acc + " <Conversation> role: " + JSON.stringify(curr?.type) + " <Response> " + JSON.stringify(curr?.message) + "<End><Conversation> "
    }, "")
    let isFileData = false;
    let fileDataNamespace = ""
    // store the new chat of user
    try {
        const [fileData, userChatStore] = await Promise.all([
            await getFileOfChat(sessionId),
            await storeChat(sessionId, {
                type: "human",
                content: prompt || "Nothing Here!"
            })
        ]);
        console.log("file data!", fileData)
        if (fileData) {
            console.log("some files found!", fileData)
            isFileData = true;
            fileDataNamespace = fileData.namespace
        }
    } catch (error) {
        console.error("Error storing chat:", error);
        socket.emit('error', { message: "An error occurred during processing" });
    }

    console.log(chatHistory, processedChatHistory)

    // langgraph state - Move all external state into LangGraph
    const StateAnnotation = Annotation.Root({
        userQueryRouterDecision: Annotation,
        userPrompt: Annotation, // string // 0TH AGENT: this is the user prompt for the process
        endGoal: Annotation, // string // 1ST AGENT:  this defines overall end goal for the process
        chainOfThoughts: Annotation, //  str // 2ND AGENT: this is the for chain of thoughts for the process
        nextStepGoal: Annotation, // str // 3RD AGENT: this is the next step goal for the process
        nextStepResponse: Annotation, // astr // 4TH AGENT: this is the next step response for the process
        messages: Annotation, // this contains full object for the response for the process for tool call analysis
        finalResponse: Annotation, // str // 5TH AGENT: this is the final response for the process
        routerDecision: Annotation,
        vectorDataBase: Annotation, // str // 6TH state: this is the vector database for the process   
        // Previously external state now moved into LangGraph state
        nextGoalData: Annotation, // Array of goal data strings
        nextStepResponses: Annotation, // Array of step response strings
        workflowExecution: Annotation, // Array of workflow execution strings,
        responseMode: Annotation, // string // this is the response mode for the process
        QuickExecutionResponse: Annotation, // string // this is the quick execution response for the process
    });

    const newChat = await trimMessages(chatHistory, envVariables.CHATHISTORY_CONTEXT);

    // agent 1 : this defines overall end goal for the process
    async function getEndGoal(state) {
        socket.emitDefineGoal()

        try {
            const llm = openaiLLm(GPT4o)
            const endGoal = await llm.stream([
                {
                    role: "system",
                    content: endGoalFinderAndPlanner
                },
                {
                    role: "user",
                    content: `
                        User Prompt: <PromptStart> ${state.userPrompt} <PromptEnd>
                        Previous Chat Context(only use this if needed dont utilize this if user's prompt is not in context of this context,this is most last priority data to work on): <ContextStart> ${processedChatHistory} <ContextEnd>
                    `
                }
            ])
            let gatheredResponse = "";
            for await (const chunk of endGoal) {
                gatheredResponse += chunk.content;
                socket.emitContent(chunk.content);
            }
            return {
                endGoal: gatheredResponse,
                // Initialize the arrays in state
                nextGoalData: [],
                nextStepResponses: [],
            }
        } catch (error) {
            console.error("Error in getEndGoal:", error);
            socket.emit('error', { message: "An error occurred during processing" });

            // Return default values even in error case
            return {
                endGoal: "Error occurred while defining the goal",
                nextGoalData: [],
                nextStepResponses: [],
                workflowExecution: [...(state.workflowExecution || []), workflowExecution.endGoal]
            };
        }
    }

    // this agent generate goal of next step
    async function getNextStepGoal(state) {
        socket.emitStepAgent()
        socket.emitStepAgentGoal()
        console.log("getNextStepGoal :  count of next goal data", state.nextGoalData?.length)
        console.log("state in getNextStepGoal", state)
        console.log("prompt for getNextStepGoal", `Here are Your input variables
                    1. end goal and plan: ${state.endGoal}
                    2. knowledge base:  ${ARX_SYSTEM_CONFIG}
                    3. previous Goals Archived (never repeat your goal just move forward with next goal from end goal and planning): ${JSON.stringify(state.nextGoalData)}
                    4. previous steps Responses executed ${JSON.stringify(state.nextStepResponses)}
                    take it forward by defining next goal,dont repeat the previous steps or goals just define the next step goal for the process
                    5. previous chain of thoughts ${JSON.stringify(state.chainOfThoughts) || ""}
                    6. Previous Chat Context(only use this if needed dont utilize this if user's prompt is not in context of this context,this is most last priority data to work on): ${processedChatHistory}
                    `)
        // console.log(`getNextStepGoal : Here are Your input variables
        //     1. end goal and plan: ${state.endGoal}
        //     2. knowledge base:  ${ARX_SYSTEM_CONFIG}
        //     3. previous Goals Archived : ${state.nextGoalData?.map((i, idx) => { `Goal ${idx} : ${i}` }).join(" . ") || ""}
        //     4. previous steps Responses executed ${state.nextStepResponses?.map((i, idx) => { `Step ${idx} Output(output of Goal ${idx}) : ${i}` }).join(" . ") || ""}
        //     take it forward by defining next goal,dont repeat the previous steps or goals just define the next step goal for the process
        //     5. previous chain of thoughts ${state.chainOfThoughts?.join(" . ") || ""}
        //     `)
        try {
            const llm = openaiLLm(GPT4o_mini)
            const nextStepGoal = await llm.stream([
                {
                    role: "system",
                    content: getNextCoTGoal
                },
                {
                    role: "user",
                    content: `Here are Your input variables
                    User Prompt: <PromptStart> ${state.userPrompt} <PromptEnd>
                    1. end goal and plan(end goal is expanded version of user prompt): <EndGoalStart> ${state.endGoal} <EndGoalEnd>
                    2. previous Goals Archived (never repeat your goal just move forward with next goal from end goal and planning): <GoalsArchivedStart> ${JSON.stringify(state.nextGoalData) || ""} <GoalsArchivedEnd>
                    3. previous steps Responses executed <PreviousStepsStart> ${JSON.stringify(state.nextStepResponses) || ""} <PreviousStepsEnd>
                    take it forward by defining next goal,dont repeat the previous steps or goals just define the next step goal for the process
                    4. previous chain of thoughts <ChainOfThoughtsStart> ${JSON.stringify(state.chainOfThoughts) || ""} <ChainOfThoughtsEnd>
                    -  knowledge base: this input field provides detailed report of all the data present in knowledge base (vector database) use this to generate goal if needed:  <KnowledgeBaseStart> ${ARX_SYSTEM_CONFIG} <KnowledgeBaseEnd>
                    5. Previous Chat Context(only use this if needed dont utilize this if user's prompt is not in context of this context,this is most last priority data to work on,last priority data from all of the above.) : <ContextStart> ${processedChatHistory} <ContextEnd>

                    `
                }
            ])
            let gatheredResponse = "";
            for await (const chunk of nextStepGoal) {
                gatheredResponse += chunk.content;
                socket.emitStepAgentGoalContent(chunk.content);
            }

            // Update the nextGoalData array in state
            const updatedGoalData = [...(state.nextGoalData || []), gatheredResponse];

            return {
                nextStepGoal: gatheredResponse,
                nextGoalData: updatedGoalData
            }
        } catch (error) {
            console.error("Error in getNextStepGoal:", error);
            socket.emit('error', { message: "An error occurred during processing" });

            // Return existing state to avoid losing data
            return {
                nextStepGoal: "Error occurred while defining next step",
                nextGoalData: state.nextGoalData || [],
                workflowExecution: [...(state.workflowExecution || []), workflowExecution.nextStepGoal]
            };
        }
    }

    // this agent generate chain of thought and execute step one by one
    async function getChainOfThoughts(state) {
        socket.emitThinking()
        console.log("getChainOfThoughts", state)

        try {
            const llm = openaiLLm(GPTo3_mini)
            const cotLLm = await llm.stream([
                {
                    role: "system",
                    content: getChainOfThoughtsPrompt
                },
                {
                    role: "user",
                    content: `Here are Your input variables
                    -keep in mind not to repeat same step that is already been archived in goals and steps executed section(if not then ignore this)
                    User Prompt: <PromptStart> ${state.userPrompt} <PromptEnd>
                    1. Previous chain of thoughts: <ChainOfThoughtsStart> ${JSON.stringify(state.chainOfThoughts) || "none this is first step so consider end goal and planning it may have clerifed starting point"} <ChainOfThoughtsEnd>
                    2. End goal and plan(this is expanded version of user prompt): <EndGoalStart> ${state.endGoal} <EndGoalEnd>
                    3. Knowledge base: <KnowledgeBaseStart> ${ARX_SYSTEM_CONFIG} <KnowledgeBaseEnd> 
                    4: this is list of goals archived till now : <GoalsArchivedStart> ${JSON.stringify(state.nextGoalData) || ""} <GoalsArchivedEnd>
                    5. this are the list of response for the steps executed till now : <StepsResponsesStart> ${JSON.stringify(state.nextStepResponse) || ""} <StepsResponsesEnd>
                    Previous Chat Context(only use this if needed dont utilize this if user's prompt is not in context of this context,this is most last priority data to work on) : <ContextStart> ${processedChatHistory} <ContextEnd>
                    
                    `
                }
            ])

            let gatheredResponse = "";
            for await (const chunk of cotLLm) {
                gatheredResponse += chunk.content;
                socket.emitContent(chunk.content);
            }

            const updatedChainOfThoughts = (state.chainOfThoughts && state.chainOfThoughts !== undefined) ?
                [...state.chainOfThoughts, ...gatheredResponse.split('.')] :
                [...gatheredResponse.split('.')];

            return {
                chainOfThoughts: updatedChainOfThoughts,
                workflowExecution: [...(state.workflowExecution || []), workflowExecution.thinking]
            }
        } catch (error) {
            console.error("Error in getChainOfThoughts:", error);
            socket.emit('error', { message: "An error occurred during processing" });

            // Return existing chain of thoughts to avoid losing data
            return {
                chainOfThoughts: state.chainOfThoughts || []
            };
        }
    }

    // tools
    // 1. vector database tool
    const vectorData = tool(
        async function (argsData) {
            socket.emitKnowledge();
            socket.emitKnowledgeItems([
                {
                    name: argsData.name,
                    text: argsData.description
                }
            ]);

            const vectorData = await queryPinecone(argsData.name || " ", argsData.numOfDocument || 15, {
                indexName: "newvector1",
                embeddingModel: textLarge3,
                namespace: "ai-formula-1 "
            });
            const vectorChunks = vectorData.join('<CHUNK>');

            return {
                vectorResults: vectorChunks
            };
        },
        {
            name: "vector_database_knowledge_base",
            description: "this is knowledge base containing all the information about high level and supportive frameworks and formulas that is needed to archive the goal",
            schema: vectorDatabaseToolItem,
        }
    );

    const quickResearch = tool(
        async function ({ searchQuery }) {
            socket.emitSearch();

            const perplexityLLM = await perplexityLLm(sonar).invoke([
                {
                    role: "system",
                    content: "You are a helpful assistant. provide quick and accurate information from scientific data, academic research papers from trusted sources "
                },
                {
                    role: "user",
                    content: `Here is the search query: ${searchQuery} |  current Date is(use if needed and dont provide past response if not mentioned) : ${currDateInStr()}
                    `
                }
            ]);

            socket.emitSearchUrls(perplexityLLM.additional_kwargs.citations);
            const searchResult = perplexityLLM.content + " <DataOver> " +
                (perplexityLLM.additional_kwargs?.citations?.join(" . ") || "");


            return {
                searchResults: perplexityLLM.content,
                citations: perplexityLLM.additional_kwargs.citations
            };
        },
        {
            name: "Internet_Quick_Search",
            description: "this tool helps you to search on internet with specific query and get the results from internet with citations of the sources. use this for low to medium level internet search. this takes comparativly less time so keep the usage radio of this tool more and if this dont give indepth data then use deep research tool",
            schema: internetSearch
        }
    );

    const deepResearch = tool(
        async function ({ searchQuery }) {
            socket.emitSearch();

            const perplexityLLM = await perplexityLLm(sonarPro).invoke([
                {
                    role: "system",
                    content: "You are a helpful assistant. provide quick and accurate information from scientific data, academic research papers from trusted sources"
                },
                {
                    role: "user",
                    content: `Here is the search query: ${searchQuery} |  current Date is(use if needed and dont provide past response if not mentioned) : ${currDateInStr()}
                    `
                }
            ]);

            socket.emitSearchUrls(perplexityLLM.additional_kwargs.citations);
            const searchResult = perplexityLLM.content + " <DataOver> " +
                (perplexityLLM.additional_kwargs?.citations?.join(" . ") || "");


            return {
                searchResults: perplexityLLM.content,
                citations: perplexityLLM.additional_kwargs.citations
            };
        },
        {
            name: "Internet_Deep_Research",
            description: "this tool helps you to search on internet with specific query and get the results from internet with citations of the sources. use this for high level and in depth research. use this wisly because this takes lot of time to execute.",
            schema: deepResearchOnInternet
        }
    );

    // tool 4: get file data 
    const fileData = tool(
        async function ({ searchQuery }) {
            socket.emitFileData()
            try {
                console.log("vector database search query :", searchQuery, fileDataNamespace, textLarge3, fileDataVector)
                const pineConeData = await queryPinecone(searchQuery || "", 50, {
                    indexName: fileDataVector,
                    namespace: fileDataNamespace || "",
                    embeddingModel: textAda002
                });
                const fileDataMerged = pineConeData.join('<CHUNK>');
                console.log("file data merged", fileDataMerged)
                return {
                    uploadedFileContext: `This is the file that user have uploaded and this is the data that we have extracted from the file: ${fileDataMerged}`,
                };
            } catch (error) {
                return "error occurred while getting file data"
            }
        },
        {
            name: "get_file_data",
            description: "this tool helps you to get the file data from the file that is uploaded by user, this will be used for getting the data from file and use it in the process.",
            schema: fileDataSchema
        }
    )

    // create agent with tools
    const defaultTools = [vectorData, quickResearch, deepResearch];
    const tools = isFileData ? [...defaultTools, fileData] : defaultTools;
    let llmWithTools = null;
    if (isFileData) {
        console.log("agent with file data tool initialized ")
        llmWithTools = openaiLLm(GPT4o).bindTools(tools);
    }
    else {
        console.log("agent with tool initialized ")

        llmWithTools = openaiLLm(GPTo3_mini).bindTools(tools);
    }
    const prebuiltAgent = createReactAgent({
        llm: llmWithTools,
        tools,
    });
    async function toolExecutionAgent(state) {
        console.log("toolExecutionAgent", state)
        try {

            const data = await prebuiltAgent.invoke({
                messages: [
                    {
                        "role": "system",
                        "content": toolExecutionAgentPrompt
                    },
                    {
                        "role": "user",
                        "content": `Here are your execution variables:  
                
                        > Assigned Goal (The immediate step to execute—focus exclusively on resolving this goal):  
                        <NextStepGoal> ${state.nextStepGoal} <NextStepGoalEnd>  
                
                        > User's Original Prompt (Only reference if necessary; do not deviate from the execution goal):  
                        <UserPrompt> ${state.userPrompt} using accurate data from internet and knowledge base vector base tools available<UserPromptEnd>  
                
                        > Logical Chain of Thought (The step-by-step reasoning leading to this execution):  
                        <ChainOfThoughts> ${state.chainOfThoughts ? state.chainOfThoughts.join(' . ') : ''} <ChainOfThoughtsEnd>  
                
                        > Previous Execution Steps (Use only if directly relevant to current execution):  
                        <PreviousSteps> ${JSON.stringify(state.nextStepResponses) || 'None'} <PreviousStepsEnd>  
                
                        > Achieved Goals (Past milestones; do not revisit unless required for execution):  
                        <GoalsArchived> ${JSON.stringify(state.nextGoalData) || ''} <GoalsArchivedEnd>  
                
                        > Prior Execution Outputs (Use for validation or continuation if necessary):  
                        <StepsResponses> ${JSON.stringify(state.nextStepResponses) || ''} <StepsResponsesEnd>  
                
                        > Context from Prior Conversations (Lowest priority—ignore unless explicitly needed):  
                        <ContextStart> ${processedChatHistory} <ContextEnd>  
                
                        > Knowledge Base Summary (Use for retrieving and applying relevant frameworks and formulas; do not search beyond this scope unless necessary):  
                        <KnowledgeBaseSummary> ${ARX_SYSTEM_CONFIG} <KnowledgeBaseSummaryEnd>  
                        
                        ${isFileData ? `> you will be provided file data access tool where you dont have to search for what is inside knowledge base try to random search to get some data then work on that data as needed and dont call file data tool more then 2 times which can limit your context window` : ""}
                        Execution Instructions:  
                        - you must have to call file data tool at least once to get the data from file and then use that data in your response.
                        - Use internet and vector database sources appropriately and practically.  
                        - Prioritize factual accuracy, structured computation, and logical progression in responses.  
                        - Do not generate generic information—each response must be data-backed, structured, and goal-oriented.
                        - 
                        `
                    }
                ]



            });

            // Update state with new response
            const updatedStepResponses = [...(state.nextStepResponses || []), ...(data.messages.map(i => {
                return i.getType() == "ai" ? i.content : undefined
            }).filter(i => i !== undefined && i.trim() !== "") || [""])];

            return {
                nextStepResponse: data.messages.map(i => {
                    // Filter out the messages that are of type "ai"
                    return i.getType() == "ai" ? i.content : undefined
                }).filter(i => i !== undefined && i !== ""),
                nextStepResponses: updatedStepResponses,
                messages: [data],
                workflowExecution: [...(state.workflowExecution || []), workflowExecution.nextResponseGeneration]
            };
        } catch (error) {
            console.error("Error in toolExecutionAgent:", error);
            socket.emit('error', { message: "An error occurred during processing" });

            // Return existing state to avoid losing data
            return {
                nextStepResponse: "Error occurred during tool execution",
                nextStepResponses: state.nextStepResponses || [],
                messages: state.messages || []
            };
        }
    }

    async function callUserQueryRoute(state) {
        console.log("callUserQueryRoute", state)
        if (state.responseMode == "quick") {
            return { userQueryRouterDecision: "quick" };
        }
        const routerLLM = openaiLLm(GPT4o_mini);
        const routeUserQuery = routerLLM.withStructuredOutput(userQuerRouter);

        try {
            const userQueryDecision = await routeUserQuery.invoke([
                {
                    role: "system",
                    content: userQueryRouterPrompt
                },
                {
                    type: "user",
                    content: `Here is your input : Current User Query (this is question that user is asking right now ) : ${state.userPrompt}  previous Chat Context<start>${processedChatHistory}<end> || This are summary of formulas and frameworks that we have <start>${ARX_SYSTEM_CONFIG}<End> , now decide which vertical to choose from ${isFileData ? "There is file data present in this means user want to get some data from file so it's must to choose inDepthAnalysisResearch" : ""} `
                }
            ])
            return { userQueryRouterDecision: userQueryDecision.next };
        } catch (error) {
            console.error("Error in callUserQueryRoute:", error);
            socket.emit('error', { message: "An error occurred during processing" });

            // Default to thinking more if there's an error
            return { userQueryRouterDecision: "thinkingMore" };
        }


    }

    // router llm invoke
    async function callLLMRouter(state) {
        console.log("callLLMRouter", state)
        // router LLM: routes the process to the next agent based on the current phase of the process
        const routerLLM = openaiLLm(GPT4o_mini);
        const router = routerLLM.withStructuredOutput(chatRouter);

        try {
            if ((state.workflowExecution?.lenght || 0) > 25) {
                socket.emitFinish();
                return { routerDecision: "quickExecution" };
            }
            const decision = await router.invoke([
                {
                    role: "system",
                    content: routerLLMPrompt
                },
                {
                    role: "user",
                    content: `Here are Your input variables:
                    1. Original Goal / user prompt: <UserPrompt> ${state.userPrompt} <UserPromptEnd>
                    2. Current phase of the process(you have to respect the last few chain of thoughts elements and your decision must respect , it can call for end of the process (then you have to move to final response) or it can call continue to execute workflow then take decision based on that, if chain of thoughts are in loop to give same kind of response then break the loop by deciding "executeTask"): <ChainOfThoughts> ${JSON.stringify(state.chainOfThoughts) || ""} <ChainOfThoughtsEnd>
                    3. Workflow that we need to follow to archive the end goal: <EndGoal> ${state.endGoal} <EndGoalEnd>
                    4. Previously executed steps (after getting data from vector database and internet): <StepsResponses> ${JSON.stringify(state.nextStepResponse) || ""} <StepsResponsesEnd>
                    5. Goals archived till now: <GoalsArchived> ${JSON.stringify(state.nextGoalData) || ""} <GoalsArchivedEnd>
                    6. Output of those goals are: <StepsExecuted> ${JSON.stringify(state.nextStepResponses) || ""} <StepsExecutedEnd>
                    7. After some steps and processes are done then it's good to call thinkMore for better response here are steps that have been executed: <WorkflowExecution> ${(state.workflowExecution || [])?.join("->")} <WorkflowExecutionEnd>
                    - Be aware of pattern of infinity loop and try to avoid that.
                    - Keep in mind not to terminate the process to finalResponse until meaningful data is gathered to give superior response using all the frameworks and formulas.
                    -you are not allowed to call "thinkMore" for more than 3 times in a row, if you are calling chain of thoughts then you have to call final response and execute task in between that. otherwise chain of thoughts will be in loop and it will not give any meaningful data.
                    -you have to properly decide the next step based on the data that is provided data and if if the chain of thoughts suggest to end the process then move forward to finalExecution. dont try to take your decision in this case
                    - Before going to final response try to run chain of thoughts last time then terminate the process to final response.
                    - it's must  suggested to call thinking after some iteractions of generating response and executing steps. for better flow of the steps
                    -there must be thinking before final response for better response
                    ${isFileData && " i have uploaded file so dont try to responde be before 'Generating response for the goal defined' because without that file data will not be access os force this behaviour where there must be 1 'Generating response for the goal defined' if it's not already "}
                    `
                }
            ]);

            return { routerDecision: decision.next };
        } catch (error) {
            console.error("Error in callLLMRouter:", error);
            socket.emit('error', { message: "An error occurred during processing" });

            // Default to thinking more if there's an error
            return { routerDecision: "thinkingMore" };
        }
    }

    function divertWorkflow(state) {
        if (state.routerDecision === "thinkingMore") {
            return "getChainOfThoughts";
        } else if (state.routerDecision === "executeTask") {
            return "getNextStepGoal";
        } else if (state.routerDecision === "finalExecution") {
            return "finalResult";
        } else {
            return "getChainOfThoughts";
        }
    }

    function divertUserQueryDecisionWorkflow(state) {
        if (state.userQueryRouterDecision === "oneShot") {
            return "finalResult";
        }
        else if (state.userQueryRouterDecision == "quick") {
            console.log(state, "osdkjfhasdkljfhalkdjfhalskdjfhlaskdjhaskdjfhk")
            return "quickExecution"
        }
        else {
            return "endGoalFinderAndPlanner"
        }
    }

    // Final result node
    async function finalResult(state) {
        console.log("finalResult", state)
        socket.emitFinish();

        try {

            const llm = openaiLLm(GPT4o);

            const finalResponseStream = await llm.stream([
                {
                    "role": "system",
                    "content": finalReport
                },
                {
                    "role": "user",
                    "content": `Here are all the inputs for generating the final expert response:  
            
                    1. Original Goal (User Prompt, most priority input for you to focus on, this is the question that the user has asked so try to answer this; other data provided are for context and to help you generate the response):  
                       <UserPrompt> ${state.userPrompt} <UserPromptEnd>  
                    
                    2. Logical Chain of Thought:  
                       <ChainOfThoughts> ${JSON.stringify(state.chainOfThoughts) || ""} <ChainOfThoughtsEnd>  
            
                    3. Executed Computations & Analysis:  
                       <StepsExecuted> ${JSON.stringify(state.nextStepResponses) || ""} <StepsExecutedEnd>  
            
                    4. Expanded End Goal:  
                       <EndGoal> ${state.endGoal || ""} <EndGoalEnd>  

                    5. Archived Goals:  
                       <GoalsArchived> ${JSON.stringify(state.nextGoalData) || ""} <GoalsArchivedEnd>

                    6. User Previous Chat Context (only use if needed; otherwise, ignore. Prioritize this input data either when others are not present or it includes some insightful data):  
                       <UserPreviousChatContext> ${processedChatHistory || ""} <UserPreviousChatContextEnd>
                    
                    ${state?.userQueryRouterDecision == "oneShot" && `
                    7. Reference Data:  
                       > This is data for all the frameworks and formulas that we work on, so just keep this for reference if needed to answer the user's query:  
                       <AllFrameworks> ${ARX_SYSTEM_CONFIG} <AllFrameworksEnd>
                       8. you will be provided file data access tool where you dont have to search for what is inside knowledge base try to search to get some data then work on that data as needed and dont call file data tool more then 2 times which can limit your context window.
                       you must have to call file data tool at least once to get the data from file and then use that data in your response
                       `}
                    ${state?.responseMode == "quick" && `
                        9. you will be provided with some previous context of the data that was i have tried to solve you have to answer from that data  <prevData>${state?.QuickExecutionResponse || ""}</prevData>`
                        }
                      Response Requirements:
                    - No process breakdowns—deliver the final, structured answer.  
                    - Focus on data-driven reasoning, not generalizations.  
                    - Use markdown formatting for clarity, including:  
                      - Headings & Subheadings  
                      - Bullet Points & Tables  
                      - LaTeX for Formulas  
                      - Mermaid.js for Visuals (when necessary)  
                    
                      Structured Answer Format:
                    - Final Answer: Direct, well-structured, expert-level resolution.  
                    - Supporting Data & Computation Summary: Essential datasets & calculations.  
                    - Strategic Takeaways: Key insights, impacts, or recommended next steps.  
            
                      Additional Instructions:
                    - Use structured sub-documents and visualizations where needed:  
                      - For complex explanations, use <document> blocks and for ending </document>
                      - For diagrams or process flows, use <visual> with Mermaid.js.  and for ending </visual>
                    - Ensure a balance between technical depth and readability.  
                    - If the answer requires different perspectives, provide a general conclusion first, then a detailed breakdown without separately labeling them—just flow the information properly.  
            
                    Ensure the response is precise, structured, and optimized for readability while maintaining analytical rigor.
                    
                    Example of Visualization:  
                    <visual>
                    <name> Workflow State Diagram </name>
                    stateDiagram
                        [*] --> Idle
                        Idle --> Processing : Start Task
                        Processing --> Success : Completed
                        Processing --> Failure : Error Occurred
                        Success --> [*]
                        Failure --> Idle : Retry
                    </visual>

                    <visual>
                    <name> Advanced Workflow Diagram </name>
                    graph TD
                        A[Start] -->|User Input| B{Valid Input?}
                        B -- Yes --> C[Process Data]
                        B -- No --> D[Show Error]
                        C --> E[Store in Database]
                        E --> F[Generate Response]
                        F --> G[End]
                        G --> H{Further Action}
                        H -- Yes --> I[Loop Back to Processing]
                        H -- No --> J[Terminate Workflow]
                    </visual>

                    <visual>
                    <name> Complex State Diagram </name>
                    stateDiagram
                        [*] --> Initialization
                        Initialization --> Idle : Setup Complete
                        Idle --> Processing : Start Task
                        Processing --> SubProcess : Execute Sub-Task
                        SubProcess --> Success : Sub-Task Completed
                        SubProcess --> Failure : Sub-Task Failed
                        Success --> Processing : Continue Main Task
                        Failure --> Idle : Retry or Abort
                        Processing --> Finalization : Task Completed
                        Finalization --> [*]
                    </visual>

                    - dont add any special character only Alphnumaric + spaces data inside node content
                    Mathematics(latex syntex):
                    - Inline Mathematics: Use $...$ (e.g., $x + y$).
                    - Block Mathematics: Use $$...$$ (e.g., $$\frac{Total\ Output}{Time\ Period}$$).
                    `
                }
            ]);
            console.log("finalResponseStream", finalResponseStream)
            let gatheredResponse = "";
            for await (const chunk of finalResponseStream) {
                gatheredResponse += chunk.content;
                socket.emitFinalResponse(chunk.content);
            }

            // Store the final response in the database
            const data = await storeChat(sessionId, {
                type: "ai",
                content: gatheredResponse,
                goalsArchived: state.nextGoalData,
                stepsExecuted: state.nextStepResponses,
            })

            return {
                finalResponse: gatheredResponse
            };
        } catch (error) {
            console.error("Error in finalResult:", error);
            socket.emit('error', { message: "An error occurred during final result generation" });

            return {
                finalResponse: "An error occurred while generating the final response. Please try again."
            };
        }
    }
    async function QuickExecution(state) {
        console.log(state, "is here ")
        try {
            const llm = openaiLLm(GPT4o_mini)
            const quickExecution = await prebuiltAgent.invoke([
                {
                    role: "system",
                    content: `You are a helpful assistant that takes user's query and available context and provide all data neccessary to answer user's question ,keep in mind you are not one who answer the question you just have to collect data from all the tools available like vector database ,files data(if available), internet search and deep research. just use this tools and gather all the data and document all the data necessary only ,directly jump to purpose dont give any intro because your response should be quick to gather all the data.`
                },
                {
                    role: "user",
                    content: `Here is the search query: ${state.userPrompt || ""} |  current Date is(use if needed and dont provide past response if not mentioned) : ${currDateInStr()}
                    `
                }
            ]);

            return {
                quickExecution: quickExecution.content,
                citations: quickExecution.additional_kwargs?.citations?.join(" . ") || "",
            }
        } catch (error) {
            console.error("Error in QuickExecution:", error);
            socket.emit('error', { message: "An error occurred during processing" });

        }
    }
    // graph
    const chatWorkflow = new StateGraph(StateAnnotation)
        .addNode("endGoalFinderAndPlanner", getEndGoal)
        .addNode("getNextStepGoal", getNextStepGoal)
        .addNode("getChainOfThoughts", getChainOfThoughts)
        .addNode("toolExecutionAgent", toolExecutionAgent)
        .addNode("finalResult", finalResult)
        .addNode("workflowRouter", callLLMRouter)
        .addNode("routeUserQuery", callUserQueryRoute)
        .addNode("quickExecution", QuickExecution)
        .addEdge("__start__", "routeUserQuery")
        .addConditionalEdges(
            "routeUserQuery",
            divertUserQueryDecisionWorkflow,
            ["endGoalFinderAndPlanner", "finalResult", "quickExecution"]
        )
        .addEdge("endGoalFinderAndPlanner", "workflowRouter")
        .addEdge("getChainOfThoughts", "workflowRouter")
        .addConditionalEdges(
            "workflowRouter",
            divertWorkflow,
            ["getChainOfThoughts", "getNextStepGoal", "finalResult"],
        )
        .addEdge("quickExecution", "finalResult")
        .addEdge("getNextStepGoal", "toolExecutionAgent")
        .addEdge("toolExecutionAgent", "workflowRouter")
        .addEdge("finalResult", "__end__")
        .compile();

    try {
        const endData = await chatWorkflow.invoke({
            userPrompt: prompt,
            responseMode: mode,
        }, {
            recursionLimit: 100
        });

        return endData;
    } catch (error) {
        console.error("Error in chatWorkflow:", error);
        socket.emit('error', { message: "An error occurred in the chat workflow" });
        return { error: "Chat workflow failed" };
    }
}