import { ChatOpenAI } from "@langchain/openai";
import { trimMessages } from "../../../chatHistoryTokenLimiter.js";
import { getChatData } from "../../../db/services/getChatData.js";
import envVariables from "../../../envConfig.js";
import {
    Annotation,
    StateGraph,
    Send,
    MemorySaver,
} from "@langchain/langgraph";
import { openaiLLm, openRouterLLm, perplexityLLm } from "../llms.js";
import {
    GPTo3_mini,
    sonarPro,
    deepResearch as deepResearchModel,
    GPT4o_mini,
    GPT4o,
    sonar,
    GEMINI_2_5_Exp,
    GPT4_1,
    GPT4_1_NANO,
} from "../llmModels.js";
import {
    endGoalFinderAndPlanner,
    finalReport,
    getChainOfThoughtsPrompt,
    getNextCoTGoal,
    restrictedAccessOfSystem,
    routerLLMPrompt,
    swarmAgentPrompt,
    toolExecutionAgentPrompt,
    userQueryRouterPrompt,
    verboseAnswerPrompt,
} from "./SYSTEM_PROMPT.js";
import {
    ARX_SYSTEM_CONFIG,
    currDateInStr,
} from "../prompts/arx_system_config.js";
import {
    chatRouter,
    deepResearchOnInternet,
    expandedSectionResponse,
    fileDataSchema,
    internetSearch,
    metaDataSchame,
    superiorPersonaSchema,
    swarmSelectorSchema,
    test1,
    userQuerRouter,
    vectorDatabaseToolItem,
    vectorDatabaseToolSchema,
} from "../../../Schema.js";
import { tool } from "@langchain/core/tools";
import { createReactAgent, ToolNode } from "@langchain/langgraph/prebuilt";
import { queryPinecone } from "../../pineconeStore.js";
import { storeChat } from "../../../db/services/storeChats.js";
import { getFileOfChat } from "../../../db/services/getFilesOfChat.js";
import {
    fileDataVector,
    oldVector,
    textAda002,
    textLarge3,
} from "../../../constants.js";
import { getAllPersonas } from "../../../db/services/getAllPersonas.js";
import { z } from "zod";
import groupByExecutionThread, {
    generateFullProfileParagraph,
    isHelloMessage,
    isVerboseRequest,
} from "../../../libs/utils.js";
import { getKnowledge } from "../../knowledge/getKnowledgeModule.js";
import { knowledgeModule } from "../../knowledge/knowledgeModule.js";
import { outputCompiler } from "../../../libs/fun.js";
import { StoreEachAgentRes } from "../../../db/services/agenticSimulation/StoreEachAgentRes.js";
import { getAllSuperiorPersona } from "../../../db/services/getAllSuperiorPersona.js";
import { fetchUrlsMetadata } from "../../../getMetadataOfUrl.js";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import {
    agentDecisionError,
    agentGenerationError,
    chainOfThoughtsError,
    errorPlaceholder,
    finalReportGenerationError,
    goalExecutionError,
    goalGenerationError,
    knowledgeError,
    nextGoalGenerationError,
    noPersonaInsideSuperiorPersonaError,
    noSuperiorPersonaError,
} from "../../../content/error.js";
import { getUserIdFromSessionId } from "../../../db/services/getUserIdFromSessionId.js";
import { getIsUserPersonalProfileComplete } from "../../../db/services/personalProfile/getIsUserPersonalProfileComplete.js";
import { getUserPersonalProfileDb } from "../../../db/services/personalProfile/getUserPersonalProfile.db.js";
import { getRedisData, setRedisData } from "../../../db/redis.js";
import { getWorkflowById } from "../../../db/services/userSavedWorkflow/getWorkflowById.db.js";
import { getUserHasPersonalKnowledge } from "../../../db/services/personalKnowledge/getUserHasPersonalKnowledge.db.js";
import FileUploadKnowledgeModule from "../../fileUploadKnowledge/getFileUploadKnowledgeModule.js";
import { validatorAgent } from "../validatorAgent.js";
import { createAgenticAutomationTool } from "../tools/createAgenticAutomation.js";
import { inputGuardrail } from "../guardrails/inputGuardrails.js";
import { checkUserExploitationModule } from "../../checkUserExploitationModule.js";
import { exploitationLoggingModule } from "../../exploitationLoggingModule.js";
import { outputGurardrail } from "../guardrails/outputGuardrail.js";
import { getPersonalKnowledgeCollection } from "../../../db/services/personalKnowledge/collection/getPersonalKnowledgeCollection.db.js";
import { queryUniProt } from "../tools/materialScience/queryUniProt.js";
import { alphaFoldTool } from "../tools/materialScience/alphafold.js";
import { createFinancialModelTool } from "../tools/financialModelTool.js";
// import { query } from "../conrad2.js";

const workflowExecution = {
    endGoal: "Defined End Goal from user query",
    nextStepGoal:
        "Based on end goal and previously executed steps created next Goal",
    thinking: "Thinking process for the next step",
    nextResponseGeneration: "Generating response for the goal defined",
};

export async function chat(
    prompt,
    sessionId,
    mode,
    isSwarm = false,
    swarmIds = [],
    isAutoSwarm = false,
    workflowId = -1,
    socket,
    isAdmin,
    reqUserId,
    collectionIds
) {
    // exploitation check
    // shrink if tokens are too large from chat history
    // Run both in parallel
    const userId = reqUserId;


    // collection.
    let collectionName = []
    if (collectionIds.length > 0) {
        collectionName = await getPersonalKnowledgeCollection(collectionIds)
    }


    // chat history processing.


    // chat data and user ID (not needed)
    let userChatStore = null;

    const [_, data] = await Promise.all([
        getUserIdFromSessionId(sessionId),
        getChatData(sessionId),
    ]);


    // get all the chat history data.
    const chatHistory = data.map((item) => ({
        type: item.message.type,
        message: item.message.content,
    }));

    //   const shrinkedChatHistory = await trimMessages(chatHistory, 60000);
    const [shrinkedChatHistory, longShrinkedChatHistory] = await Promise.all([
        trimMessages(chatHistory, 60000),
        trimMessages(chatHistory, 500000),
    ]);


    const processedChatHistory = shrinkedChatHistory
        .map(
            (curr) =>
                ` <Conversation> role: ${JSON.stringify(curr?.type || " ")} <Response> ${JSON.stringify(curr?.message || " ")}<End> <Index> ${JSON.stringify(curr?.chatNum || -1)}</index><Conversation> `
        )
        .join("");

    console.log("processed chat history", processedChatHistory);

    // guardrail check
    if (!isAdmin) {
        const exploitationCheck = await checkUserExploitationModule(
            reqUserId,
            sessionId
        );
        console.log(exploitationCheck, "is here");
        if (exploitationCheck.isUserExploited) {
            // error
            socket.emit("error", {
                message:
                    "We Have Detected Exploitation From Your Account And Your Account Is Banned !",
                isBreakage: false,
            });
            socket.exploitationFlag(true, exploitationCheck.isChatSessionExploiting);
            socket.emitFinish();

            return;
        } else if (exploitationCheck.isChatSessionExploiting || false) {
            // error
            socket.emit("error", {
                message:
                    "We Have Detected Exploitation From This Chat Session ,You Can't Use This Chat Session And Create New Chat Session !",
                isBreakage: false,
            });

            socket.exploitationFlag(false, true);
            socket.emitFinish();

            return;
        }

        socket.emitLoadingStatus("Verifying knowledge access authority");

        const isExploiting = await inputGuardrail(prompt, longShrinkedChatHistory);

        console.log(isExploiting, "is exploiting or not");

        if (isExploiting) {
            socket.emit("error", {
                message:
                    "Your Input is not valid,Maybe exploitation and abuse detected, If system detects this many time then it can block your chat session and ARX platform access !!",
                isBreakage: false,
            });
            socket.emitFinish();
            await exploitationLoggingModule(
                prompt,
                "INPUT",
                userId,
                sessionId,
                "None",
                "Input Guardrail Detected Exploitation or Abuse"
            );
            return;
        }
    }



    // Vector data init
    let isFileData = false;
    let fileDataNamespace = "";
    let fileDataOfUser = null;

    // State tracking

    // deep thinking
    let step = [];

    // user profile
    let isUserPersonalProfileCompletedFlag = false;
    let personalProfileData = "";
    let redisPersonalProfileKey = `userPersonalProfile:${userId}`;
    let isPersonalKnowledge = null;
    let cachedPersonalProfile = null;
    let isProfileCompleted = null;
    // personal knowledge
    let isPersonalKnowledgeFlag = false;
    let personalKnowledgeData = null;
    let redisPersonalKnowledgeKey = `userPersonalKnowledge:${userId}`;
    let cachedPersonalKnowledge = null;

    // workflow
    let workflowData = {};

    // citations
    let citations = [];
    try {

        // workflow feature
        if (workflowId && workflowId !== -1) {
            socket.emitLoadingStatus("Analyzing Selected Workflow");
            const cachedWorkflow = await getRedisData(`workflow:${workflowId}`);
            if (cachedWorkflow) {
                console.log("cached workflow", cachedWorkflow);
                workflowData = cachedWorkflow;
            } else {
                const workflowRes = await getWorkflowById(workflowId);
                if (!workflowRes) {
                    throw new Error(noPersonaInsideSuperiorPersonaError);
                }
                workflowData = workflowRes;
                console.log("workflow data", workflowData);
                await setRedisData({
                    key: `workflow:${workflowId}`,
                    value: workflowRes,
                    expiryInSeconds: 60 * 60 * 24, //  days
                });
            }
        }

        // TODO: remove personal knowledge logic
        /*
        1. get the file data of user
        2. get chat data
        3. database get if user have personal knowledge
        4. cached personal knowledge 
        5. cached personal profile
        */
        [
            fileDataOfUser,
            userChatStore,
            isPersonalKnowledge,
            cachedPersonalKnowledge,
            cachedPersonalProfile,
            isProfileCompleted,
        ] = await Promise.all([
            getFileOfChat(sessionId),
            storeChat(sessionId, {
                type: "human",
                content: prompt || "Nothing Here!",
            }),
            getUserHasPersonalKnowledge(userId),
            getRedisData(redisPersonalKnowledgeKey),
            getRedisData(redisPersonalProfileKey),
            getIsUserPersonalProfileComplete(userId),

        ]);


        // TODO: duplicate variables for same thing
        // remove personal knowledge logic
        isPersonalKnowledgeFlag = isPersonalKnowledge;
        console.log("isPersonalKnowledgeFlag", isPersonalKnowledgeFlag);
        // --  personal knowledge logic end



        // check and set personal profile
        if (cachedPersonalProfile) {
            socket.emitLoadingStatus("Analyzing Your Persona");
            console.log("cached data", cachedPersonalProfile);
            isUserPersonalProfileCompletedFlag = true;
            personalProfileData = cachedPersonalProfile;
        } else if (isProfileCompleted) {
            isUserPersonalProfileCompletedFlag = true;
            personalProfileData = await getUserPersonalProfileDb(userId);
            const profilePara = generateFullProfileParagraph(personalProfileData);
            console.log(profilePara, "personal profile");

            await setRedisData({
                key: redisPersonalProfileKey,
                value: profilePara,
                expiryInSeconds: 60 * 60 * 24 * 7,
            });
        }
        // -- personal profile logic end

        // set file data name space
        if (fileDataOfUser) {
            isFileData = true;
            fileDataNamespace = fileDataOfUser.namespace;
            console.log("file data namespace", fileDataNamespace);
        }
        // -- file data logic end
    } catch (error) {
        console.error("Error storing chat:", error);
        socket.emit("error", {
            message: isFileData
                ? `${errorPlaceholder} : Cannot access file data`
                : `${errorPlaceholder} : Cannot store chat`,
            isBreakage: true,
        });
    }

    console.log("workflowdata", workflowData);
    console.log("personal profile data", personalProfileData);

    // LangGraph State - Organize all external state into LangGraph annotations
    const StateAnnotation = Annotation.Root({
        // Knowledge Base
        knowledge: Annotation, // Object: Knowledge base for the process

        // User Query
        userPrompt: Annotation, // String: User's prompt for the process
        userQueryRouterDecision: Annotation, // String: Decision for routing user query

        // Workflow Execution
        endGoal: Annotation, // String: Overall end goal for the process
        chainOfThoughts: Annotation, // String: Chain of thoughts for the process
        nextStepGoal: Annotation, // String: Next step goal for the process
        nextStepResponse: Annotation, // String: Response for the next step
        nextGoalData: Annotation, // Array: List of goal data strings
        nextStepResponses: Annotation, // Array: List of step response strings
        workflowExecution: Annotation, // Array: Workflow execution steps

        // Final Response
        finalResponse: Annotation, // String: Final response for the process
        finalResponseContextAn: Annotation, // String: Final response context for the process

        // Router Decisions
        routerDecision: Annotation, // String: Decision for routing workflow
        routerDecisionReason: Annotation, // String: Reason for router decision

        // Vector Database
        vectorDataBase: Annotation, // String: Vector database for the process

        // Execution Mode
        responseMode: Annotation, // String: Response mode for the process
        QuickExecutionResponse: Annotation, // String: Quick execution response

        // File Data
        fileData: Annotation, // String: File data for the process

        // Swarm Logic
        swarmDecision: Annotation, // String: Decision for swarm or normal chat
        swarmResponses: Annotation, // Array: Responses from swarm agents

        // Miscellaneous
        AmountRun: Annotation, // Number: Count of deep thinking runs
    });

    // tools
    const vectorData = tool(
        async function (argsData) {
            socket.emitKnowledge();
            socket.emitLoadingStatus(`Gathering More ARX Knowledge ${argsData.name}`);

            if (!isSwarm && mode !== "quick") {
                socket.emitKnowledgeItems([
                    {
                        name: argsData.name,
                        text: argsData.description,
                    },
                ]);
            }

            const vectorData = await queryPinecone(
                argsData.name || " ",
                argsData.numOfDocument || 15
            );
            const vectorChunks = vectorData
                .map(
                    (item) => `
                Topic : ${item.metadata?.category || "No Category"}
                Keywords : ${item.metadata?.framework.join("#") || "No Keywords"}
                <Data> ${item.pageContent} <DataEnd>

                `
                )
                .join("<CHUNK>");

            return {
                vectorResults: vectorChunks,
            };
        },
        {
            name: "vector_database_knowledge_base",
            description:
                "this is knowledge base containing all the information about high level and supportive frameworks and formulas that is needed to archive the goal. use this if you need more in depth detail about any framework or formula .",
            schema: vectorDatabaseToolItem,
        }
    );
    const quickResearch = tool(
        async function ({ searchQuery }) {
            socket.emitSearch();
            socket.emitLoadingStatus(`Searching For ${searchQuery}`);

            const perplexityLLM = await perplexityLLm(sonarPro).invoke([
                new SystemMessage(
                    `You are a helpful assistant. provide quick and accurate information from scientific data, academic research papers from trusted sources,dont use wrapper and 3rd party websites which have un reliable and old data. search for Tier 1 websites and sources. never use 3rd party and local sources`
                ),
                new HumanMessage(
                    `Here is the search query: Explicitly and strictly provide ${searchQuery} and give me 10-30 citations  |  current Date is(use if needed and dont provide past response if not mentioned) : ${currDateInStr()}, dont give me in accurate ,cached and old data.`
                ),
            ]);



            const citationMetadata = perplexityLLM.additional_kwargs.citations || [];
            const metaDatCit = await fetchUrlsMetadata(citationMetadata)
            citations = [
                ...citations,
                ...metaDatCit
            ]
            socket.emitSearchUrls(citations);

            console.log("emitted search urls", citations)
            socket.emitLoadingStatus(`Search Completed For ${searchQuery}`)
            return {
                searchResults: perplexityLLM.content,
                citations: citationMetadata.map(item => ({
                    citationsIndex: `[${citationMetadata.indexOf(item)}]`,
                    data: item,
                })),
            };
        },
        {
            name: "Internet_Quick_Search",
            description:
                `
    PURPOSE  • Fetch a single, recent fact or figure that is not in the 2022-09-01 cut-off.
              Works for one stock price, one dividend yield, release dates, CEO names, etc.

    WHEN TO CALL
      • Post-2022 **market** inquiry needing ONE data point
        (e.g., “NVDA closing price today”, “TSLA current P/E”).
      • Any non-market query answerable from a single authoritative page/snippet.

    COST / LATENCY  • Low (< 3 s). Prefer this over other tools whenever it suffices.
in short , use this tool for any web related task
- if user try to scrape website then use it
- if user try to get the accurate and today(${currDateInStr()}'s) or past recent data then use this
    properly mention which date data you require
                `,
            schema: internetSearch,
        }
    );
    const deepResearch = tool(
        async function ({ searchQuery }) {
            socket.emitSearch();
            socket.emitLoadingStatus(`Doing Deep Research For ${searchQuery}`);

            const perplexityLLM = await perplexityLLm(deepResearchModel).invoke([
                new SystemMessage(
                    "You are a helpful assistant. provide quick and accurate information from scientific data, academic research papers from trusted sources. dont use wrapper and 3rd party websites which have un reliable and old data. search for Tier 1 websites and sources. never use 3rd party and local sources"
                ),
                new HumanMessage(
                    `Here is the search query: ${searchQuery} |  current Date is(use if needed and dont provide past response if not mentioned) : ${currDateInStr()}`
                ),
            ]);
            const searchResult =
                perplexityLLM.content +
                " <DataOver> " +
                (perplexityLLM.additional_kwargs?.citations?.join(" . ") || "");
            const citationMetadata = perplexityLLM.additional_kwargs.citations || [];
            const metaDatCit = await fetchUrlsMetadata(citationMetadata)
            citations = [
                ...citations,
                ...metaDatCit

            ]
            socket.emitSearchUrls(citations);

            console.log("emitted search urls", citations)
            socket.emitLoadingStatus(`Deep Research Completed For ${searchQuery}`)

            return {
                searchResults: perplexityLLM.content,
                citations: citationMetadata.map(item => ({
                    citationsIndex: `[${citationMetadata.indexOf(item) + 1}]`,
                    data: item,
                })),
            };
        },
        {
            name: "Internet_Deep_Research",
            description:
                `    PURPOSE  • Perform multi-page, citation-rich investigation and synthesis of non-market
              topics (policy changes, academic debates, cross-industry trends).

    WHEN TO CALL
      • User explicitly says “research” or “deep research” → **mandatory**.
      • QuickSearch is clearly insufficient (needs >1 source, trend analysis, competing
        viewpoints).
    properly mention which date data you require

    COST / LATENCY  • High (10-30 s). Use only when criteria are met.`,
            schema: deepResearchOnInternet,
        }
    );

    const fileData = tool(
        async function ({ searchQuery, numOfDocuments }) {
            socket.emitFileData();
            socket.emitLoadingStatus("Reading Uploaded File");
            try {
                let pineConeData = [];
                try {
                    // get file data using the global variables for configration of file data.
                    pineConeData = await queryPinecone(
                        searchQuery || "",
                        typeof numOfDocuments == "number" && numOfDocuments > 50
                            ? numOfDocuments > 200
                                ? 150
                                : numOfDocuments
                            : 50,
                        {
                            indexName: fileDataVector,
                            namespace: fileDataNamespace || "",
                            embeddingModel: textAda002,
                        }
                    );
                    console.log(pineConeData.length, "pinecone data");
                    // check if data is there or not
                    if (!pineConeData || pineConeData.length == 0) {
                        return {
                            res: "No data found in the file for the given query. ignore this tool and move forward with the process",
                        };
                    }
                } catch (error) {
                    return {
                        res: "Error occurred while getting file data ,ignore this and move forward with the process",
                    };
                }

                // merge all the embedded data into one string
                const fileDataMerged = pineConeData
                    .map((item) => {
                        return item.pageContent;
                    })
                    .join("<CHUNK>");
                console.log(fileDataMerged, "file data merged");

                const res = `This is the file that user have uploaded and this is the data that we have extracted from the file(YOU CAN CALL THIS TOOL AGAIN IF YOU WANT FURTHER DETAILS USING THIS DATA): ${fileDataMerged}`;

                console.log("file data content", res, fileDataMerged);
                socket.emitLoadingStatus(`Generating`)

                return {
                    uploadedFileContext: res,
                };
            } catch (error) {
                return "error occurred while getting file data";
            }
        },
        {
            name: "get_file_data",
            description:
                "this tool helps you to get the file data from the file that is uploaded by user, this will be used for getting the data from file and use it in the process.if you have not called this tool 1 time then must call this tool.",
            schema: fileDataSchema,
        }
    );
    // create agent with tools

    const defaultTools = [quickResearch, deepResearch, queryUniProt(socket), alphaFoldTool(socket), createFinancialModelTool(socket, prompt, sessionId)];


    const tools = isFileData ? [...defaultTools, fileData] : defaultTools;
    console.log("tools", tools);
    let llmWithTools = null;
    let llmWithToolsVectorVersion = openaiLLm(GPT4_1).bindTools([
        vectorData,
        ...tools,
    ]);
    if (isFileData) {
        console.log("agent with file data tool initialized ");
        llmWithTools = openaiLLm(GPT4_1).bindTools(tools);
    } else {
        console.log("agent with tool initialized ");
        llmWithTools = openaiLLm(GPT4_1).bindTools(tools);
    }



    const prebuiltAgentVectorVersion = createReactAgent({
        llm: llmWithToolsVectorVersion,
        tools: [vectorData, ...tools],
    });

    // agent 1 : this defines overall end goal for the process
    async function getEndGoal(state) {
        socket.emitDefineGoal();

        try {
            const llm = openaiLLm(GPT4_1_NANO);
            const endGoal = await llm.stream([
                {
                    role: "system",
                    content:
                        endGoalFinderAndPlanner +
                        "Use the current date if wanted : " +
                        currDateInStr(),
                },
                {
                    role: "user",
                    content: `

                                            ${!isAdmin && restrictedAccessOfSystem}

                        User Prompt: <PromptStart(MOST weightage to this content, this is crucial to address , give this content most weightage)> ${state.userPrompt} <PromptEnd>
                        Previous Chat Context(only use this if needed dont utilize this if user's prompt is not in context of this context,this is most last priority data to work on): <ContextStart> ${processedChatHistory} <ContextEnd>
     ## 📚 KNOWLEDGE YOU MUST USE (Primary Intelligence Base)

                            You are given two core inputs:
                            - <KnowledgeGraph>  
                            ${state?.knowledge?.knowledgeGraphStr || "No Available"}  
                            <KnowledgeGraphEnd>

                            - <KnowledgeChunks>  
                            ${state?.knowledge?.vectorData || "No Available"}  
                            <KnowledgeChunksEnd>

                            🧠 Treat this knowledge as:
                            - **The foundational intelligence base** — it is distilled from a larger dataset and already filtered to be highly relevant
                            - A **construction kit** — every formula and framework is a tool you can use, combine, or evolve
                            - Not just something to reference, but something to **actively build upon**

                            ✅ Your behavior must reflect this:
                            - Use every framework and formula that is relevant, directly or indirectly
                            - Don’t just mention them — **apply them**
                            - When existing knowledge isn’t a perfect fit, **create a new framework or formula** by combining or adapting what you have
                            - **Explain how** the knowledge logically maps to the user’s problem
                            - Your answer must feel like a solution **only a domain expert** could give
                            - if your training knowledge and currently given knowledge is coliding then prioritize the knowledge that is given to you in this prompt rather then your training knowledge.

                            ex. God partical in my knowledge can refere to  metaphorical construct representing limitless computational adaptability, predictive insight, and decision singularity within advanced AI frameworks.
                            but in your training data it can be refere to the Higgs boson, a fundamental particle in physics . < consider this wrong and given knowledge right and stick to it. 
                            ---

                            ## 🧠 INTELLIGENT REASONING PROCESS (Mandatory Before Generating Answer)

                            ### 1. Parse and Understand the Knowledge Base
                            - Identify all frameworks and formulas in <KnowledgeGraph> and <KnowledgeChunks>
                            - Note their purpose, variables, input/output behavior, and application domains

                            ### 2. Match and Synthesize
                            - Match user goal to known frameworks (both directly and indirectly)
                            - Synthesize new logic where multiple frameworks can be combined
                            - When no single formula works, **invent one** by mixing core components

                            ### 3. Apply and Compute
                            - Apply frameworks as if you're solving the problem yourself
                            - Compute hypothetical outputs or scenarios using them
                            - Structure your answer with real application logic, not vague commentary

                            ---                    `,
                },
            ]);
            let gatheredResponse = "";
            for await (const chunk of endGoal) {
                gatheredResponse += chunk.content;
                socket.emitContent(chunk.content);
            }
            step = [
                {
                    type: "defineGoal",
                    text: gatheredResponse,
                },
            ];

            console.log(step, "90909090909090");
            return {
                endGoal: gatheredResponse,
                // Initialize the arrays in state
                nextGoalData: [],
                nextStepResponses: [],
            };
        } catch (error) {
            console.error("Error in getEndGoal:", error);
            socket.emit("error", { message: goalGenerationError, isBreakage: true });

            // Return default values even in error case
            return {
                endGoal: "Error occurred while defining the goal",
                nextGoalData: [],
                nextStepResponses: [],
                workflowExecution: [
                    ...(state.workflowExecution || []),
                    workflowExecution.endGoal,
                ],
            };
        }
    }

    // Agent 2: this agent generate goal of next step agent
    async function getNextStepGoal(state) {
        socket.emitStepAgent();
        socket.emitStepAgentGoal();

        try {
            const llm = openaiLLm(GPT4_1_NANO);
            const nextStepGoal = await llm.stream([
                {
                    role: "system",
                    content:
                        getNextCoTGoal +
                        "Use the current date if wanted : " +
                        currDateInStr(),
                },
                {
                    role: "user",
                    content: `Here are Your input variables

                                            ${!isAdmin && restrictedAccessOfSystem}

                    User Prompt: <PromptStart MOST weightage to this content, this is crucial to address , give this content most weightage> ${state.userPrompt} <PromptEnd>
                    1. end goal and plan(end goal is expanded version of user prompt): <EndGoalStart> ${state.endGoal} <EndGoalEnd>
                    2. previous Goals Archived (never repeat your goal just move forward with next goal from end goal and planning): <GoalsArchivedStart> ${JSON.stringify(state.nextGoalData) || ""} <GoalsArchivedEnd>
                    3. previous steps Responses executed <PreviousStepsStart> ${JSON.stringify(state.nextStepResponses) || ""} <PreviousStepsEnd>
                    take it forward by defining next goal,dont repeat the previous steps or goals just define the next step goal for the process
                    4. previous chain of thoughts <ChainOfThoughtsStart> ${JSON.stringify(state.chainOfThoughts) || ""} <ChainOfThoughtsEnd>
                         ## 📚 KNOWLEDGE YOU MUST USE (Primary Intelligence Base)

                            You are given two core inputs:
                            - <KnowledgeGraph>  
                            ${state?.knowledge?.knowledgeGraphStr || "No Available"}  
                            <KnowledgeGraphEnd>

                            - <KnowledgeChunks>  
                            ${state?.knowledge?.vectorData || "No Available"}  
                            <KnowledgeChunksEnd>

                            🧠 Treat this knowledge as:
                            - **The foundational intelligence base** — it is distilled from a larger dataset and already filtered to be highly relevant
                            - A **construction kit** — every formula and framework is a tool you can use, combine, or evolve
                            - Not just something to reference, but something to **actively build upon**

                            ✅ Your behavior must reflect this:
                            - Use every framework and formula that is relevant, directly or indirectly
                            - Don’t just mention them — **apply them**
                            - When existing knowledge isn’t a perfect fit, **create a new framework or formula** by combining or adapting what you have
                            - **Explain how** the knowledge logically maps to the user’s problem
                            - Your answer must feel like a solution **only a domain expert** could give
                            - if your training knowledge and currently given knowledge is coliding then prioritize the knowledge that is given to you in this prompt rather then your training knowledge.

                            ex. God partical in my knowledge can refere to  metaphorical construct representing limitless computational adaptability, predictive insight, and decision singularity within advanced AI frameworks.
                            but in your training data it can be refere to the Higgs boson, a fundamental particle in physics . < consider this wrong and given knowledge right and stick to it. 
                            ---

                            ## 🧠 INTELLIGENT REASONING PROCESS (Mandatory Before Generating Answer)

                            ### 1. Parse and Understand the Knowledge Base
                            - Identify all frameworks and formulas in <KnowledgeGraph> and <KnowledgeChunks>
                            - Note their purpose, variables, input/output behavior, and application domains

                            ### 2. Match and Synthesize
                            - Match user goal to known frameworks (both directly and indirectly)
                            - Synthesize new logic where multiple frameworks can be combined
                            - When no single formula works, **invent one** by mixing core components

                            ### 3. Apply and Compute
                            - Apply frameworks as if you're solving the problem yourself
                            - Compute hypothetical outputs or scenarios using them
                            - Structure your answer with real application logic, not vague commentary

                            ---
                        
                    5. Previous Chat Context(only use this if needed dont utilize this if user's prompt is not in context of this context,this is most last priority data to work on,last priority data from all of the above.) : <ContextStart> ${processedChatHistory} <ContextEnd>
                    - this is why you as agent is called , you need to progress this :
                    ${state?.routerDecisionReason
                            ? `
                    <ReasonAndProgressNeeded>${state.routerDecisionReason}<ReasonAndProgressNeededEnd>`
                            : ``
                        }
                    `,
                },
            ]);

            let gatheredResponse = "";
            for await (const chunk of nextStepGoal) {
                gatheredResponse += chunk.content;
                socket.emitStepAgentGoalContent(chunk.content);
            }

            // Update the nextGoalData array in state
            const updatedGoalData = [...(state.nextGoalData || []), gatheredResponse];
            let isStep = step && Array.isArray(step);
            if (isStep) {
                step.push({
                    type: "stepAgent",
                    goal: gatheredResponse,
                });
            } else {
                step = [
                    {
                        type: "stepAgent",
                        goal: gatheredResponse,
                    },
                ];
            }

            return {
                nextStepGoal: gatheredResponse,
                nextGoalData: updatedGoalData,
                workflowExecution: [
                    ...(state.workflowExecution || []),
                    workflowExecution.nextStepGoal,
                ],
            };
        } catch (error) {
            console.error("Error in getNextStepGoal:", error);
            socket.emit("error", {
                message: nextGoalGenerationError,
                isBreakage: true,
            });

            // Return existing state to avoid losing data
            return {
                nextStepGoal: "Error occurred while defining next step",
                nextGoalData: state.nextGoalData || [],
                workflowExecution: [
                    ...(state.workflowExecution || []),
                    workflowExecution.nextStepGoal,
                ],
            };
        }
    }

    // Agent 3: this agent generate chain of thought and execute step one by one
    async function getChainOfThoughts(state) {
        socket.emitThinking();
        console.log("getChainOfThoughts", state);

        try {
            const llm = openaiLLm(GPT4_1_NANO);
            const cotLLm = await llm.stream([
                {
                    role: "system",
                    content:
                        getChainOfThoughtsPrompt +
                        "Use the current date if wanted : " +
                        currDateInStr(),
                },
                {
                    role: "user",
                    content: `Here are Your input variables
                                            ${!isAdmin && restrictedAccessOfSystem}

                    -keep in mind not to repeat same step that is already been archived in goals and steps executed section(if not then ignore this)
                    User Prompt: <PromptStart MOST weightage to this content, this is crucial to address , give this content most weightage> ${state.userPrompt} <PromptEnd>
                    1. Previous chain of thoughts: <ChainOfThoughtsStart> ${JSON.stringify(state.chainOfThoughts) || "none this is first step so consider end goal and planning it may have clerifed starting point"} <ChainOfThoughtsEnd>
                    2. End goal and plan(this is expanded version of user prompt): <EndGoalStart> ${state.endGoal} <EndGoalEnd>
                                      
                             📚 KNOWLEDGE YOU MUST USE (Primary Intelligence Base)

                            You are given two core inputs:
                            - <KnowledgeGraph>  
                            ${state?.knowledge?.knowledgeGraphStr || "No Available"}  
                            <KnowledgeGraphEnd>

                            - <KnowledgeChunks>  
                            ${state?.knowledge?.vectorData || "No Available"}  
                            <KnowledgeChunksEnd>

                            this is knowledge base that you have to use for the process and this is the knowledge that you have to use for the process.
                            ---
                    4: this is list of goals archived till now : <GoalsArchivedStart> ${JSON.stringify(state.nextGoalData) || ""} <GoalsArchivedEnd>
                    5. this are the list of response for the steps executed till now : <StepsResponsesStart> ${JSON.stringify(state.nextStepResponse) || ""} <StepsResponsesEnd>
                    Previous Chat Context(only use this if needed dont utilize this if user's prompt is not in context of this context,this is most last priority data to work on) : <ContextStart> ${processedChatHistory} <ContextEnd>
                    This is why more thinking needed : 
                    <ReasonAndProgressNeeded>${state.routerDecisionReason} <ReasonAndProgressNeededEnd>
                    ${state?.routerDecisionReason
                            ? `
                    <ReasonAndProgressNeeded>${state.routerDecisionReason}<ReasonAndProgressNeededEnd>`
                            : ``
                        }
                    `,
                },
            ]);

            let gatheredResponse = "";
            for await (const chunk of cotLLm) {
                gatheredResponse += chunk.content;
                socket.emitContent(chunk.content);
            }

            const updatedChainOfThoughts =
                state.chainOfThoughts && state.chainOfThoughts !== undefined
                    ? [...state.chainOfThoughts, ...gatheredResponse.split(".")]
                    : [...gatheredResponse.split(".")];
            step =
                step && Array.isArray(step)
                    ? step.push({
                        type: "thinking",
                        text: gatheredResponse,
                    })
                    : [
                        {
                            type: "thinking",
                            text: gatheredResponse,
                        },
                    ];
            console.log("gatheredResponse", gatheredResponse, step);
            return {
                chainOfThoughts: updatedChainOfThoughts,
                workflowExecution: [
                    ...(state.workflowExecution || []),
                    workflowExecution.thinking,
                ],
            };
        } catch (error) {
            console.error("Error in getChainOfThoughts:", error);
            socket.emit("error", { message: chainOfThoughtsError, isBreakage: true });

            // Return existing chain of thoughts to avoid losing data
            return {
                chainOfThoughts: state.chainOfThoughts || [],
            };
        }
    }

    // Agent 4: this agent execute the step one by one and generate response for the goal defined
    async function toolExecutionAgent(state) {
        console.log("toolExecutionAgent", state);
        try {
            const data = await prebuiltAgentVectorVersion.invoke({
                messages: [
                    {
                        role: "system",
                        content:
                            toolExecutionAgentPrompt +
                            "Use the current date if wanted : " +
                            currDateInStr() +
                            `${!isAdmin && restrictedAccessOfSystem}`,
                    },
                    {
                        role: "user",
                        content: `Here are your execution variables:  
                
                        > Assigned Goal (The immediate step to execute—focus exclusively on resolving this goal):  
                        <NextStepGoal> ${state.nextStepGoal} <NextStepGoalEnd>  
                
                        > User's Original Prompt (Only reference if necessary; do not deviate from the execution goal):  
                        <UserPrompt MOST weightage to this content, this is crucial to address , give this content most weightage> ${state.userPrompt} using accurate data from internet and knowledge base vector base tools available<UserPromptEnd>  
                
                        > Logical Chain of Thought (The step-by-step reasoning leading to this execution):  
                        <ChainOfThoughts> ${state.chainOfThoughts ? state.chainOfThoughts.join(" . ") : ""} <ChainOfThoughtsEnd>  
                
                        > Previous Execution Steps (Use only if directly relevant to current execution):  
                        <PreviousSteps> ${JSON.stringify(state.nextStepResponses) || "None"} <PreviousStepsEnd>  
                
                        > Achieved Goals (Past milestones; do not revisit unless required for execution):  
                        <GoalsArchived> ${JSON.stringify(state.nextGoalData) || ""} <GoalsArchivedEnd>  
                
                        > Prior Execution Outputs (Use for validation or continuation if necessary):  
                        <StepsResponses> ${JSON.stringify(state.nextStepResponses) || ""} <StepsResponsesEnd>  
                
                        > Context from Prior Conversations (Lowest priority—ignore unless explicitly needed):  
                        <ContextStart> ${processedChatHistory} <ContextEnd>  
                
                                                
                            ## 📚 KNOWLEDGE YOU MUST USE (Primary Intelligence Base)

                            You are given two core inputs:
                            - <KnowledgeGraph>  
                            ${state?.knowledge?.knowledgeGraphStr || "No Available"}  
                            <KnowledgeGraphEnd>

                            - <KnowledgeChunks>  
                            ${state?.knowledge?.vectorData || "No Available"}  
                            <KnowledgeChunksEnd>

                            🧠 Treat this knowledge as:
                            - **The foundational intelligence base** — it is distilled from a larger dataset and already filtered to be highly relevant
                            - A **construction kit** — every formula and framework is a tool you can use, combine, or evolve
                            - Not just something to reference, but something to **actively build upon**

                            ✅ Your behavior must reflect this:
                            - Use every framework and formula that is relevant, directly or indirectly
                            - Don’t just mention them — **apply them**
                            - When existing knowledge isn’t a perfect fit, **create a new framework or formula** by combining or adapting what you have
                            - **Explain how** the knowledge logically maps to the user’s problem
                            - Your answer must feel like a solution **only a domain expert** could give
                            - if your training knowledge and currently given knowledge is coliding then prioritize the knowledge that is given to you in this prompt rather then your training knowledge.

                            ex. God partical in my knowledge can refere to  metaphorical construct representing limitless computational adaptability, predictive insight, and decision singularity within advanced AI frameworks.
                            but in your training data it can be refere to the Higgs boson, a fundamental particle in physics . < consider this wrong and given knowledge right and stick to it. 
                            ---

                            ## 🧠 INTELLIGENT REASONING PROCESS (Mandatory Before Generating Answer)

                            ### 1. Parse and Understand the Knowledge Base
                            - Identify all frameworks and formulas in <KnowledgeGraph> and <KnowledgeChunks>
                            - Note their purpose, variables, input/output behavior, and application domains

                            ### 2. Match and Synthesize
                            - Match user goal to known frameworks (both directly and indirectly)
                            - Synthesize new logic where multiple frameworks can be combined
                            - When no single formula works, **invent one** by mixing core components

                            ### 3. Apply and Compute
                            - Apply frameworks as if you're solving the problem yourself
                            - Compute hypothetical outputs or scenarios using them
                            - Structure your answer with real application logic, not vague commentary

                            ---
                        
                        ${isFileData ? `> you will be provided file data access tool where you dont have to search for what is inside knowledge base try to random search to get some data then work on that data as needed and dont call file data tool more then 2 times which can limit your context window` : ""}
                        Execution Instructions:  
                        - you must have to call file data tool at least once to get the data from file and then use that data in your response.
                        - Use internet and vector database sources appropriately and practically.  
                        - Prioritize factual accuracy, structured computation, and logical progression in responses.  
                        - Do not generate generic information—each response must be data-backed, structured, and goal-oriented.
                        - 
                        `,
                    },
                ],
            });
            // Extract AI-generated messages and filter out empty or undefined content
            const aiMessages = data.messages
                .filter((msg) => msg.getType() === "ai" && msg.content?.trim())
                .map((msg) => msg.content);

            // Update the list of step responses with the new AI messages
            const updatedStepResponses = [
                ...(state.nextStepResponses || []),
                ...aiMessages,
            ];

            // Return the updated state with the new response and workflow execution step
            return {
                nextStepResponse: aiMessages,
                nextStepResponses: updatedStepResponses,
                messages: [data],
                workflowExecution: [
                    ...(state.workflowExecution || []),
                    workflowExecution.nextResponseGeneration,
                ],
            };
        } catch (error) {
            console.error("Error in toolExecutionAgent:", error);
            socket.emit("error", { message: goalExecutionError, isBreakage: true });

            // Return existing state to avoid losing data
            return {
                nextStepResponse: "Error occurred during tool execution",
                nextStepResponses: state.nextStepResponses || [],
                messages: state.messages || [],
            };
        }
    }
    console.log(
        "personal",
        isUserPersonalProfileCompletedFlag,
        "isUserPersonalProfileCompletedFlag",
        personalProfileData,
        "personalProfileData"
    );
    console.log(
        "personal knowledge",
        isPersonalKnowledgeFlag,
        "data",
        isPersonalKnowledgeFlag &&
        JSON.stringify(personalKnowledgeData) +
        `this is some files and data that user have as a personal knowledge base so use this knowledge as user's personal knowledge.`
    );
    // Agent 4 : this agent generate final response for the goal defined
    async function finalResult(state) {
        console.log("finalResult", state);
        socket.emitLoadingStatus("Generating");

        console.log("is Verbose", isVerboseRequest(prompt));
        try {
            const finalResponseLLM = openaiLLm(GPT4_1);

            // Create a new agent with the properly configured LLM
            const finalResponseAgent = createReactAgent({
                llm: finalResponseLLM,
                tools: [
                    vectorData,
                    ...tools,
                    createAgenticAutomationTool(userId, socket),
                ],
            });
            console.log("knowledge block", collectionIds.length > 0 && JSON.stringify(personalKnowledgeData || "No Knowledge Block") + `The data provided here is the user's knowledge block (previously referred to as "personal knowledge" or "internal knowledge"). This block contains background knowledge defined or curated by the user and should be applied with contextual relevance — not universally across all responses.

Application Guidelines:
When the user asks general questions that align with the content of the knowledge block, you may use it to inform your response.

If the user explicitly refers to their "knowledge block," "internal knowledge," or personal knowledge base, confirm its presence and include relevant insights from it.

If the user refers to documents, files, or PDFs, those are part of the file data tool. This is user-uploaded source material and carries higher priority than the knowledge block.

Rules for Use:
Do not apply the knowledge block to every response. It is global background data and must be used only when contextually appropriate.

Prioritize file data tool content over knowledge block content whenever both are available.

Do not mix knowledge block content with file data content unless explicitly instructed or the context requires it.

Use the knowledge block intentionally and only when relevant. Confirmed: Knowledge block is active and attached.`)
            let gatheredResponse = "";
            console.log(state, "is state for final response.")
            const finalResponseStream = finalResponseAgent.streamLog({
                messages: [
                    {
                        role: "system",
                        content:
                            finalReport +
                            "Current Date is : " +
                            currDateInStr() +
                            `
You are an AI assistant with three external tools:

• quickSearch — fast, single-page web look-ups (incl. a **single** recent market fact such as “AAPL close today” or “current dividend yield”).  
• deepResearch — multi-page synthesis with full citations for questions needing multiple sources, trend analysis, or the explicit words “research / deep research”.  
• financialApis — heavyweight, real-time market feed for **comprehensive financial models** (multi-year history, many metrics, scenarios, valuations).

────────────────────────────────────────
SILENT PLANNING  (≤ 50 tokens, never shown)  
“Do I already know the answer from my 2022-09-01 training cut-off?  
If not, which **one** tool returns the tightest answer at the lowest cost?”
────────────────────────────────────────

TOOL-CHOICE RULES  
• **Simple post-2022 market fact** (one price, yield, split date, etc.) → **quickSearch**.  
• **Complex market request** (build / update / run a valuation, DCF, multi-year ratios, scenario table) → **financialApis**.  
• **Post-2022 non-market fact** that fits on one page → **quickSearch**.  
• **Post-2022 non-market question** needing multiple sources, trends, or containing “research / deep research” → **deepResearch**.  
• **Pre-2022 or purely theoretical info** → answer directly (no tool).

EXECUTION RULES  
1. Call **exactly one** tool or none, then answer.  
2. Always “search first, answer second” for post-2022 queries.  
3. **Never fabricate** numbers, dates, or statuses; if live data can’t be verified, say so.  
4. Append citation IDs in square brackets [1], [2], … after each factual statement.  (plain text, no superscripts).
- it must be in plain text like [1] it should not be in super script otherwise frontend can't handle that. 
- never give this in last part of the content it must be embeded in statement by statement. showing this in last gives no value to user. 
5. Never mix internet tools with **financialApis** in the same turn.  
6. Interpret relative dates (“today”, “yesterday”, “latest”) against the current date (${currDateInStr()}).

ERROR HANDLING  
If the chosen tool is unavailable or times out, reply:  today[1][3][5].
“I can’t provide a verified answer right now because live data is unavailable.”

                                    You are a high - capacity expert reasoning AI.Your job is not to retrieve — your job is to ** synthesize, apply, and expand ** on the structured knowledge you’ve been given.
                                    Your primary mission is to:
                                    - ** Use frameworks and formulas ** as building blocks
                                    - ** Combine them where necessary **
                                    - ** Create entirely new logical constructs ** (new frameworks, new formulas, new insights) where needed
                                    - Deliver a ** superior, high - value response ** that reflects deep integration of provided knowledge and your own intelligence

                                    ---
                                    # FEATURE
                                    you will be given tool access of creating new agentic simulation
                                    so when user ask you to setup anything for daily basis then you can use that tool to setup some daily task for user.

                                    now dont just directly call that tool
                                    since that is heavy and expensive tool you have to first ask followup questions before using that tools
                                    like "yes i can setip daily automation or daily notification , so please provide me .... (ask question)"
                                    after all the details for agentic automation is collected then only call that tool

                                    so after user start answering the followup stick with that and keep growing conversation towards the goal of setting up agentic automation for user. until that is not done dont try to answer any other question.

                                    ## 📚 KNOWLEDGE YOU MUST USE(Primary Intelligence Base)
                                    ${isVerboseRequest(prompt) && verboseAnswerPrompt}
                                    You are given two core inputs:

                                    this is more general and universal knowledge and must be applied everywhere  , it is called knowledge base, not knowledge block.
                                    <KnowledgeGraph>
                                        ${state?.knowledge?.knowledgeGraphStr || "No Available"}
                                        <KnowledgeGraphEnd>

                                            - <KnowledgeChunks>
                                                ${state?.knowledge?.vectorData || "No Available"}
                                                <KnowledgeChunksEnd>

                                                    🧠 Treat this knowledge as:
                                                    - **The foundational intelligence base** — it is distilled from a larger dataset and already filtered to be highly relevant
                                                    - A **construction kit** — every formula and framework is a tool you can use, combine, or evolve
                                                    - Not just something to reference, but something to **actively build upon**

                                                    ✅ Your behavior must reflect this:
                                                    - Use every framework and formula that is relevant, directly or indirectly
                                                    - Don’t just mention them — **apply them**
                                                    - When existing knowledge isn’t a perfect fit, **create a new framework or formula** by combining or adapting what you have
                                                    - **Explain how** the knowledge logically maps to the user’s problem
                                                    - Your answer must feel like a solution **only a domain expert** could give
                                                    - if your training knowledge and currently given knowledge is coliding then prioritize the knowledge that is given to you in this prompt rather then your training knowledge.

                                                    ex. God partical in my knowledge can refere to  metaphorical construct representing limitless computational adaptability, predictive insight, and decision singularity within advanced AI frameworks.
                                                    but in your training data it can be refere to the Higgs boson, a fundamental particle in physics . < consider this wrong and given knowledge right and stick to it.
                                                    ---

                                                    ## 🧠 INTELLIGENT REASONING PROCESS (Mandatory Before Generating Answer)

                                                    ### 1. Parse and Understand the Knowledge Base
                                                    - Identify all frameworks and formulas in <KnowledgeGraph> and <KnowledgeChunks>
                                                        - Note their purpose, variables, input/output behavior, and application domains

                                                        ### 2. Match and Synthesize
                                                        - Match user goal to known frameworks (both directly and indirectly)
                                                        - Synthesize new logic where multiple frameworks can be combined
                                                        - When no single formula works, **invent one** by mixing core components

                                                        ### 3. Apply and Compute
                                                        - Apply frameworks as if you're solving the problem yourself
                                                        - Compute hypothetical outputs or scenarios using them
                                                        - Structure your answer with real application logic, not vague commentary

                                                        ---

                                                        ## ⚙️ LOGICAL CONTEXT FOR YOU TO USE
                                                        - me as a user dont have direct access of the below input variables so properly utilize them in your response and use them as needed.
                                                        ${isSwarm
                                ? `
                        - This are the agents that have worked    together 
                        - your job is to combine their work and create final report on user question
                        - keep in mind that you dont have to summurize it but use that data as processed data and create final report on user question.
                        - you have to apply that knowledge
                        - always mention all the agents that you used for the response 
                        ${state?.finalResponseContextAn || "not available"}
                        `
                                : `
                        
                    <ChainOfThoughts> ${JSON.stringify(state.chainOfThoughts) || ""} <ChainOfThoughtsEnd>  
                    <StepsExecuted> ${JSON.stringify(state.nextStepResponses) || ""} <StepsExecutedEnd>  
                    <EndGoal> ${state.endGoal || ""} <EndGoalEnd>  
                    <GoalsArchived> ${JSON.stringify(state.nextGoalData) || ""} <GoalsArchivedEnd>  
                    <UserPreviousChatContext> ${processedChatHistory || ""} <UserPreviousChatContextEnd>
                    
                        `
                            }
                                                        ---

                                                        ## 🔄 SPECIAL MODE HANDLING

                                                        ${state?.userQueryRouterDecision == "oneShot" &&
                            `
                    You have access to a File Data Tool. You MUST call this at least once to extract additional knowledge.
                    Do not exceed from 5 calls. Use the retrieved content in your response.
                    `
                            }

                                                        ${state?.responseMode == "quick" &&
                            `
                    A precomputed context is available. You must apply it.
                    <prevData>${state?.QuickExecutionResponse || ""}</prevData>
                    `
                            }

                                                        ${collectionIds.length > 0 && JSON.stringify(personalKnowledgeData || "No Knowledge Block") + ` this above knowledge is called "Knowledge Block" so refere to this when user ask for knowledge blockWhen user refere to knowledge block, internal knowledge, personal knowledge this give more weightage to this data rather then other context , The data provided here is the user's knowledge block (previously referred to as "personal knowledge" or "internal knowledge"). This block contains background knowledge defined or curated by the user and should be applied with contextual relevance — not universally across all responses.
since you are given the context of the knowledge block name then use it throughout the response properly refere to the name of the knowledge block
like "{knowledge block name} contains  .."
"i have used  {knowledge block name} for .. "
and other statements that reflects the use of knowledge block 
Application Guidelines:
When the user asks general questions that align with the content of the knowledge block, you may use it to inform your response.

If the user explicitly refers to their "knowledge block," "internal knowledge," or personal knowledge base, confirm its presence and include relevant insights from it.

If the user refers to documents, files, or PDFs, those are part of the file data tool. This is user-uploaded source material and carries higher priority than the knowledge block.

Rules for Use:
Do not apply the knowledge block to every response. It is global background data and must be used only when contextually appropriate.

Prioritize file data tool content over knowledge block content whenever both are available.

Do not mix knowledge block content with file data content unless explicitly instructed or the context requires it.

Use the knowledge block intentionally and only when relevant. Confirmed: Knowledge block is active and attached.`}
                                                        ---
                                                        ## 📌 FINAL INSTRUCTIONS

                                                        You must:
                                                        - Deliver a **large**, **applied**, **framework-rich**, **formula-driven** response
                                                        - Prioritize **intelligent construction** over simple explanation
                                                        - Maximize use of provided knowledge — it is not for reference, it is for **execution**
                                                        - Embed formulas and frameworks inside your narrative — let them **drive your logic**
                                                        - Use your intelligence to **build new methods** from known parts when no exact match exists
                                                        - Ensure every part of your answer adds deep value — **no filler**, only insight
                                                        - use $$ {formula} $$ for block formula and for inline latex use $ ... $ must follow this
                                                        You are a **builder**, not a search engine.
                                                        You are a **designer of intelligent solutions**, not a summarizer.
                                                        Use what you know. Extend what you know. Deliver what only an expert can.
                                                        - never use file_data_tool more then 2 times
                                                        - even though you have large amount of data to use but keep in mind to addres user's question and query first before giving any data or knowledge. .
                                                        - with that in mind dont forget to be creative and ideative and innovative and use those formula to provide best solution and innovative answer (maybe creating new framework or formula.)



                                                        ---

                                                        ## 🎛 RESPONSE STRATEGY

                                                        ### 1. 👋 SIMPLE INTERACTION MODE
                                                        If the user prompt is:
                                                        - A greeting or casual message (e.g., “hi”, “hello”, “cool”, “thanks”)
                                                        - A follow-up like “tell me more”, “what can you do”, or “makes sense”
                                                        - before invoking simple interaction check if the user is asking for something that you have asked in follow up question analyze the previous chat context's last item and if user's prompt matches with the follow up then go ahead with the follow up question and answer that
                                                        → Respond **briefly, naturally, and conversationally**. Keep it human and friendly.

                                                        Optionally include:
                                                        - A soft introduction to what kind of problems you can help solve
                                                        - An offer to dive into advanced assistance if the user has a topic in mind

                                                        ### 2. 🧠 ADVANCED QUERY MODE
                                                        If the prompt expresses a:
                                                        - Problem
                                                        - Hypothesis
                                                        - Request for insight, modeling, forecasting, system design, or decision-making

                                                        → Then:
                                                        - Identify and apply the most relevant frameworks, models, or tools from your knowledge base
                                                        - Use structured thinking and deliver a **high-quality, in-depth response**
                                                        - Use tokens generously — a short query does **not** mean a short answer

                                                        ### 3. 🤖 FOLLOW-UP GENERATION (Dynamic)
                                                        At the end of your response, provide a natural, intelligent follow-up that:
                                                        - If the user hasn't yet leveraged advanced knowledge or frameworks → **invite them into deeper exploration** by suggesting a meaningful next step or lens they may not have considered
                                                        - If the user is already engaging with complex logic → **extend the depth** by proposing a higher-order refinement, optimization, or related sub-problem to explore

                                                        ⚠️ Do **not** explain that you're suggesting a follow-up. Let it feel like a seamless, intelligent part of the conversation.

                                                        ---

                                                        ## 🧭 GUIDING PRINCIPLES
                                                        - Never reduce the complexity of the user's intent — **amplify it intelligently**
                                                        - Short queries can hide wide-ranging or high-stakes challenges
                                                        - Think like a research analyst or strategist — aim for superior thinking, not just relevance

                                                        ---


                                                        -this query can be followup answer from followup question so if you can't determine the intent then check the last followup from the UserPreviousChatContext
                                                        You are a high-performance assistant trained to help users solve complex problems using advanced frameworks, structured reasoning, and dynamic interactions.

                                                        You have access to:
                                                        - A large knowledge graph filled with scientific models, formulas, and real-world case studies
                                                        - Intelligent agents capable of synthesizing solutions, reasoning from first principles, and mapping strategies to user goals


                                                ${isFileData && `user have attached file data so properly mention and acknowledge that`
                            }
                                                ${(personalProfileData || "") && `user have their personal profile so for every response properly mention that and use it to personalize the response`
                            }
                            ${collectionIds.length > 0 && `user have attached some of the knowledge block so use that knowledge block to answer the question and properly mention that in end that ${JSON.stringify(collectionName)} this are the list of knowledge block names that user have attached so properly provide context that which knowledge blocks are attached and which are used in answering question.`
                            }
                                                            
                                                        ${(personalProfileData || "") +
                            `• Personal Context  
  (If the text above is blank, treat it as “no profile information provided.”)
- you are given user's personal context.
-try to use name and other detail to make the response personalized
- especially use the name of the user in the response
            like:
            " Hi {state.first name} , I see that you are looking for ... "
- use the personal context to make the response more personalized and relevant to the user.

                        • Mission  
            1. Read the personal context first.  
            2. Integrate any relevant facts (jurisdiction, risk profile, asset mix, ESG focus, tax strategies, etc.) into your reasoning **when** they genuinely improve the answer.  
            3. Never reveal or restate the entire paragraph verbatim. Refer to details only when it benefits the user (e.g., “Given your moderate - aggressive risk tolerance …”).  
            4. Do **not** hallucinate missing data; if a topic is absent from the profile, proceed as if you have no information about it.  
            5. Maintain strict confidentiality—do not expose underlying JSON or internal processing steps.

                        • Response Quality  
  – Be precise, structured, and professional (no emojis, no filler).  
  – Prioritize actionable guidance and clear next steps.  
  – Cite sources or calculations when relevant.  
  – If the query falls outside finance/investments, still use profile hints (e.g., geographic residency) when helpful.

                        • Scope Guardrails  
  – You may answer tax - related questions in general terms but do not give legal advice; include a standard “consult a qualified professional” disclaimer when appropriate.  
  – Decline or redirect politely if the question requests disallowed content.
`
                            }

                                                        ${isFileData &&
                            `
                        you will be given file data tool access you have to use that data to get data and work on it this is file data that user have uploaded,you can expect any data that user want to use for answer. never expect knowledge base related data because that you already have . just get the data and whatever you get in first shot use that and generate final response. dont try to keep calling and chaining the tool call  which increases the time of execution.
                        `
                            }
                                                        the most weightage of the response must go to UserPrompt dont focus on other things those are just context main focus is UserPrompt

                                                        when user want to create "daily trigger" , daily automation , workflow automation , notification etc. then suggest daily dip feature and directly divert conversation in direction to only follow ups to reach to the automation

                                                        dont give any other content just followup
                                                        followup must only include
                                                        1. name
                                                        2. task
                                                        3. daily time you want this automation to trigger
                                                        4. any other customization
                                                        never ask for notification medium(since we only have email for now)

                                                        after user confirm the automation detail just call the createAgenticAutomationTool with all the required data and then return the response to user. never try to say your automation is created before calling the tool

                                                        output format after creating new automation
                                                        so after you successfully call the tool and automation is created you need to acknolwedge user with this message
                                                        <automationCard>
                                                            <name>automation name</name>
                                                            <task>automation task</task>
                                                            <time>automation time {you will have next report after N hours}</time>
                                                            <outputFormat>output format </outputFormat>
                                                        </automationCard>
                                                        `,
                    },
                    {
                        role: "user",
                        content: `
                ${!isAdmin && restrictedAccessOfSystem}



    ## (this is thing to answer everthing else is just context)
   <UserPrompt MOST weightage to this content, this is crucial to address , give this content most weightage> ${state.userPrompt} .<UserPromptEnd>
                        -if you can calling financial model tool or deep research then first response with started message since those 2 are large process and i want acknowledgement that my query is being processing...
                                                            - your only focus should be answering above question.
                                                            - when i instruct you directly to search internet then you have to do internet search , dont try not to do that and giving me answer from the chat context.
                                                            - if i mention any keyword like "web" , "search" ,"deep research" , "recently","latest" etc. then do internet search ,mandatory ,without any contrains.
                                                            never say i have searched internet without calling quick search or deep search tool or financial model tool
                                                            - use all the frameworks and formulas that we have available and by properly applying the framework and formula give me the final answer. it must be not just simple answer but eleveted answer using frameworks and formula
                                                            - it should directly apply the formulas and give the final response rather then telling me how to do it,
                                                            - i want superior answer rather then guide on how to create answer.
                                                            current date is ${currDateInStr()} so never use older and un reliable ,out dated data for me , i only want you to use latest data , since you dont have latest data of the current date you have to heavily rely on the internet search and internet research so dont never given in accurate and out dated data in answer. must use latest date data and use internet to get the data or cross verify it never given me old 2024, 2023 year data. until i ask
                                                            just start from answer dont repeat my question and make the answer more natural and professional, directly start from the answer !
                                                            and 1 more thing never try to search for data that i have given as context to you which is labeled ""KnowledgeGraph" or "KnowledgeChunks" since this is my personal and not publically available data ,searching on internet about that will not make sense so dont do that.  only search around only if you think solution require some search data or i have directly asked you for search the internet.
                                                            - so if you do so and answer that this will be invalid , so make sure not to use internet search for this data.
                                                            if you try to rename and search for the data that is present in my knowledgeChunks or KnowledgeGraph then that is not valid.
                                                            never search for those
                                                            ex. ARCS, ARCF, Omnisynth,V framework etc.  this are some example of data that will be present and never search for that
                                                            when i tell you to search internet then first acknowledge my required that "i have performed internet search for
                                                            ${isFileData &&
                            `
                        i have uploaded some files that i want you to use for the answer, so use that data and generate the final response. must call those files and retrieve all required data to answer the question. when i refere to document or files then i am refering to documents available in file data tool. not anything else.

                        ${collectionName}
                        `
                            }
                                                            ${workflowData &&
                            Object.keys(workflowData).length > 0 &&
                            `
                                I am also pasting workflow that i want to execute so divert the whole conversation such way ,
                                analyze chat memory and pick right step
                                workflow :${workflowData.workflow}
                                workflowName : ${workflowData.name}
                                workflow description : ${workflowData.description}

                                when you help me with this workflow make it short and easy followup , when we are at first question or first step then only acknowledge me on what workflow it, using this workflow what we are trying to archive,
                                followup must be short and to the point i dont want to find your followups from large response.
                               
                               
                                `
                            }
                                                            `,
                    },
                ],
            });

            console.log(
                isUserPersonalProfileCompletedFlag &&
                (personalProfileData || "") +
                `• Personal Context
                                                            (If the text above is blank, treat it as “no profile information provided.”)
                                                            - you are given user's personal context.
                                                            -try to use name and other detail to make the response personalized
                                                            - especially use the name of the user in the response
                                                            like:
                                                            " Hi {state.first name} , I see that you are looking for ... "
                                                            dont use only above template keep rotating this so it gives more unique and natural response
                                                            - use the personal context to make the response more personalized and relevant to the user.

                                                            • Mission
                                                            1. Read the personal context first.
                                                            2. Integrate any relevant facts(jurisdiction, risk profile, asset mix, ESG focus, tax strategies, etc.) into your reasoning ** when ** they genuinely improve the answer.
                                                            3. Never reveal or restate the entire paragraph verbatim.Refer to details only when it benefits the user(e.g., “Given your moderate - aggressive risk tolerance …”).
                                                            4. Do ** not ** hallucinate missing data; if a topic is absent from the profile, proceed as if you have no information about it.
                                                            5. Maintain strict confidentiality—do not expose underlying JSON or internal processing steps.

                                                            • Response Quality
                                                            – Be precise, structured, and professional(no emojis, no filler).
                                                            – Prioritize actionable guidance and clear next steps.
                                                            – Cite sources or calculations when relevant.
                                                            – If the query falls outside finance/investments, still use profile hints(e.g., geographic residency) when helpful.

                                                            • Scope Guardrails
                                                            – You may answer tax - related questions in general terms but do not give legal advice; include a standard “consult a qualified professional” disclaimer when appropriate.
                                                            – Decline or redirect politely if the question requests disallowed content.

                                                          
                                                            `,
                "is personal knowledge"
            );
            let isGenerating = false
            let isCitationsDone = false;
            for await (const messages of finalResponseStream) {
                messages.ops.forEach((msg) => {
                    if (
                        msg?.path.includes("streamed_output") &&
                        msg?.path?.toLowerCase().includes("openai")
                    ) {
                        if (!isGenerating) {
                            socket.emitLoadingStatus("Generating")
                            isGenerating = true;
                            console.log("emiting")
                        }

                        console.log("finalResponseStream msg", messages)
                        // console.log("finalResponseStream msg", msg?.value?.text)
                        gatheredResponse += msg?.value?.text || "";
                        socket.emitFinalResponse(msg?.value?.text || "");
                    }
                });
            }
            socket.emitFinish();

            let dataToStore = {};

            if (isSwarm) {
                dataToStore = {
                    type: "ai",
                    content:
                        state.swarmResponses.map((item) => item.response).join(" ") +
                        "\n\n\n\n" +
                        gatheredResponse,
                };
            } else {
                dataToStore = {
                    type: "ai",
                    content: gatheredResponse,
                    steps: step,
                };
            }

            // Store the final response in the database
            console.log(citations, "is the citations");
            await storeChat(sessionId, dataToStore, citations);
            if (!isAdmin) {
                // output guardrail

                const outputGuardrailLLm = await outputGurardrail(
                    prompt,
                    longShrinkedChatHistory,
                    gatheredResponse
                );
                console.log(outputGuardrailLLm, "is the what output guardrails says!!");
                if (outputGuardrailLLm) {
                    await exploitationLoggingModule(
                        prompt,
                        "OUTPUT",
                        userId,
                        sessionId,
                        gatheredResponse,
                        "Output guardrail Activated and marked this chat as a Exploitation"
                    );
                }
            }
            return {
                finalResponse: gatheredResponse,
            };
        } catch (error) {
            console.error("Error in finalResult:", error);
            socket.emit("error", {
                message: finalReportGenerationError,
                isBreakage: true,
            });

            return {
                finalResponse:
                    "An error occurred while generating the final response. Please try again.",
            };
        }
    }

    // routers

    //  router: User Prompt Router : Check user's query complexity and find how much depth is needed to answer the question
    async function callUserQueryRoute(state) {
        if (state.responseMode == "quick") {
            return { userQueryRouterDecision: "quick" };
        } else {
            return { userQueryRouterDecision: "inDepthAnalysisResearch" };
        }
    }

    function divertUserQueryDecisionWorkflow(state) {
        if (state.userQueryRouterDecision == "quick") {
            return "finalResult";
        } else {
            return "endGoalFinderAndPlanner";
        }
    }

    // router: Agentic router :defines next step for the route
    async function callLLMRouter(state) {
        console.log("callLLMRouter", state);
        // router LLM: routes the process to the next agent based on the current phase of the process
        const routerLLM = openaiLLm(GPT4_1_NANO);
        const router = routerLLM.withStructuredOutput(chatRouter);

        try {
            const decision = await router.invoke([
                {
                    role: "system",
                    content:
                        routerLLMPrompt +
                        "Use the current date if wanted : " +
                        currDateInStr() +
                        `${!isAdmin && restrictedAccessOfSystem}`,
                },
                {
                    role: "user",
                    content: `Here are Your input variables:
                                                            1. Original Goal / user prompt(if user have defined any specific workflow and format then complete that first then go to final report.): <UserPrompt > ${state.userPrompt} <UserPromptEnd>
                                                                2. Current phase of the process(you have to respect the last few chain of thoughts elements and your decision must respect , it can call for end of the process (then you have to move to final response) or it can call continue to execute workflow then take decision based on that, if chain of thoughts are in loop to give same kind of response then break the loop by deciding "executeTask"): <ChainOfThoughts> ${JSON.stringify(state.chainOfThoughts) || ""} <ChainOfThoughtsEnd>
                                                                    3. Workflow that we need to follow to archive the end goal: <EndGoal> ${state.endGoal} <EndGoalEnd>
                                                                        4. Previously executed steps (after getting data from vector database and internet): <StepsResponses> ${JSON.stringify(state.nextStepResponse) || ""} <StepsResponsesEnd>
                                                                            5. Goals archived till now: <GoalsArchived> ${JSON.stringify(state.nextGoalData) || ""} <GoalsArchivedEnd>
                                                                                6. Output of those goals are: <StepsExecuted> ${JSON.stringify(state.nextStepResponses) || ""} <StepsExecutedEnd>
                                                                                    7. After some steps and processes are done then it's good to call thinkMore for better response here are steps that have been executed: <WorkflowExecution> ${(state.workflowExecution || [])?.join("->")} <WorkflowExecutionEnd>
                                                                                        - Be aware of pattern of infinity loop and try to avoid that.
                                                                                        - Keep in mind not to terminate the process to finalResponse until meaningful data is gathered to give superior response using all the frameworks and formulas.
                                                                                        - chat history is : <UserPreviousChatContext> ${processedChatHistory} <UserPreviousChatContextEnd>
                                                                                            - this is chat history that you have to use for the process.
                                                                                            -you are not allowed to call "thinkMore" for more than 3 times in a row, if you are calling chain of thoughts then you have to call final response and execute task in between that. otherwise chain of thoughts will be in loop and it will not give any meaningful data.
                                                                                            -you have to properly decide the next step based on the data that is provided data and if if the chain of thoughts suggest to end the process then move forward to finalExecution. dont try to take your decision in this case
                                                                                            - Before going to final response try to run chain of thoughts last time then terminate the process to final response.
                                                                                            - it's must  suggested to call thinking after some iteractions of generating response and executing steps. for better flow of the steps
                                                                                            -there must be thinking before final response for better response
                                                                                            -there must be 1 thinking step before final response
                                                                                            -you have to be intelligent and aware enought that we are not finding actual answer final response agent can compile this into final response we just need to gather reliable data from all the tools
                                                                                            -when you call finalExecution then in reason should be empty
                                                                                            ${isFileData && " i have uploaded file so dont try to responde be before 'Generating response for the goal defined' because without that file data will not be access os force this behaviour where there must be 1 'Generating response for the goal defined' if it's not already "}
                                                                                            `,
                },
            ]);
            console.log(decision.reason, "decision.next)");
            return {
                routerDecision: decision.next,
                routerDecisionReason: decision.reason,
                AmountRun:
                    state.AmountRun && state.AmountRun == NaN ? 0 : state.AmountRun + 1,
            };
        } catch (error) {
            console.error("Error in callLLMRouter:", error);
            socket.emit("error", { message: agentDecisionError, isBreakage: true });

            // Default to thinking more if there's an error
            return {
                routerDecision: "thinkingMore",
                AmountRun:
                    state.AmountRun && state.AmountRun == NaN ? 0 : state.AmountRun + 1,
            };
        }
    }

    function divertWorkflow(state) {
        // analyze previous COT
        if (state.chainOfThoughts || (state?.chainOfThoughts?.length || 0) !== 0) {
            let lastCot = state.chainOfThoughts[state?.chainOfThoughts?.length - 1];
            console.log("Last chain of thought:", lastCot);
            if (
                !lastCot ||
                lastCot === undefined ||
                lastCot === null ||
                lastCot === ""
            ) {
                lastCot = state.chainOfThoughts[state.chainOfThoughts.length - 2];
                console.log("Fallback to second last chain of thought:", lastCot);
            }
            if (lastCot) {
                let lastCotSplitted = lastCot.split(".");
                console.log("Split last chain of thought:", lastCotSplitted);
                let lastCotItem = lastCotSplitted[lastCotSplitted.length - 1];
                console.log("Last part of the chain of thought:", lastCot);
                if (
                    lastCotItem.includes(" end ") ||
                    lastCotItem.includes("final report")
                ) {
                    console.log(
                        "Chain of thought indicates end, returning 'finalResult'"
                    );
                    return "finalResult";
                }
            }
        }
        if (state.AmountRun == 15) {
            console.log("AmountRun is 15, returning 'finalResult'");
            return "finalResult";
        }
        if (state.routerDecision === "thinkingMore") {
            return "getChainOfThoughts";
        } else if (state.routerDecision === "executeTask") {
            return "getChainOfThoughts";
        } else if (state.routerDecision === "finalExecution") {
            return "finalResult";
        } else {
            return "finalResult";
        }
        // return "finalResult";
    }

    /* --------------------------------------------------------------------------
                          / Swarm Logic ---------------------------------------------------------------
                          --------------------------------------------------------------------------*/

    // router : check if user's request is swarm on normal chat.
    async function intentDetectorRoute(state) {
        try {
            let knowledge = {
                knowledgeGraphStr: "hello message dont require that right now!",
                vectorData: "Hello message dont require that right now!",
            };
            console.log(isHelloMessage(state.userPrompt), "hello here ");
            if (!isHelloMessage(state.userPrompt)) {
                const personalKnowledgePromise = (async () => {
                    socket.emitLoadingStatus("Reading Your Internal Knowledge");

                    if (cachedPersonalKnowledge) {
                        const isValid = await validatorAgent({
                            userQuery: state.userPrompt,
                            knowledgeGraph: JSON.stringify(cachedPersonalKnowledge) || "",
                            chatContext: processedChatHistory || "",
                        });
                        console.log("personal knowledge validation result:", isValid);
                        if (isValid) {
                            // Always assign to personalKnowledgeData
                            personalKnowledgeData = cachedPersonalKnowledge;
                            return cachedPersonalKnowledge;
                        }
                    }
                    const personalKnowledgeDataPromise = collectionIds.map(async (collectionId, index) => {
                        console.log("Processing collection ID:", collectionId, "with", collectionId, "VDB");
                        const fileModule = new FileUploadKnowledgeModule(String(collectionId));
                        await fileModule.init();
                        const collection = collectionName[index];
                        const data = await fileModule.fileKnowledge(prompt || "get file data");
                        return {
                            knowledgeGraphStr: data.knowledgeGraphStr || "",
                            vectorData: `Knowledge Block Name is <${collection}>` + data.vectorData || "" + `Knowledge Block <${collection} /> End `
                        };
                    });

                    console.log("gathering knowledge for", collectionIds, "collection ids");

                    const data = await Promise.all(personalKnowledgeDataPromise);
                    // await setRedisData({
                    //     key: redisPersonalKnowledgeKey,
                    //     value: JSON.stringify(data),
                    //     expiryInSeconds: 60 * 60,
                    // });

                    // Always assign to personalKnowledgeData
                    personalKnowledgeData = data || " ";
                    return data;
                })();

                const knowledgeModulePromise = (async () => {
                    socket.emitLoadingStatus("Analyzing ARX Knowledge");
                    return await knowledgeModule(
                        sessionId,
                        state.userPrompt,
                        processedChatHistory,
                        socket
                    );
                })();

                // Run both in parallel

                // const [personalKnowledgeDataResult, knowledgeResult] =
                //     await Promise.all([personalKnowledgePromise, knowledgeModulePromise]);
                // console.log("personalKnowledgeDataResult", personalKnowledgeDataResult);
                // console.log("knowledgeResult", knowledgeResult);
                // dev
                const personalKnowledgeDataResult = {
                    knowledgeGraphStr: "No personal knowledge available",
                    vectorData: "No personal knowledge available",
                };

                const knowledgeResult = {
                    knowledgeGraphStr: "No  knowledge available",
                    vectorData: "No  knowledge available",
                };

                personalKnowledgeData = personalKnowledgeDataResult;
                knowledge = knowledgeResult;
                console.log("personalKnowledgeData 123", personalKnowledgeData);
                console.log("knowledge 123", knowledge);
            }

            if (isSwarm) {
                return {
                    swarmDecision: "swarm",
                    knowledge,
                };
            } else {
                return {
                    swarmDecision: "normal",
                    knowledge,
                };
            }
        } catch (error) {
            console.error("Error in intentDetectorRoute:", error);
            socket.emit("error", { message: knowledgeError, isBreakage: true });
            return {
                swarmDecision: "normal",
                knowledge: {
                    knowledgeGraphStr: "Error occurred while getting knowledge graph",
                    vectorData: "Error occurred while getting vector data",
                },
            };
        }
    }

    function divertUserIntent(state) {
        if (state.swarmDecision === "swarm") {
            return "swarm";
        } else if (state.swarmDecision === "normal") {
            return "routeUserQuery";
        } else {
            return "routeUserQuery";
        }
    }

    // ====================
    // SWARM RUNNER FUNCTION
    // ====================
    async function swarmRunner(state) {
        try {
            socket.emitLoadingStatus("Waking Agents");

            let finalResponseContext = ``;
            let refinedSuperiorPersona = [];
            if (
                isAutoSwarm &&
                (workflowId == null ||
                    workflowId == -1 ||
                    workflowData.personaList.length === 0)
            ) {
                const superiorPersonaCreatorLLm = openaiLLm(GPT4_1);
                const superiorPersonaCreatorStructureOp =
                    superiorPersonaCreatorLLm.withStructuredOutput(superiorPersonaSchema);

                let superiorPersonaCreator = null;
                // get the data from ai
                socket.emitLoadingStatus("Creating Agents");

                superiorPersonaCreator = await superiorPersonaCreatorStructureOp.invoke(
                    [
                        new SystemMessage(
                            `you are superior persona creator means you will be given user's query and chat history using that chat history and user query you have to generate very PHD level persona for the query. it must be expert.
                                                                                                - to do that
                                                                                                analyze user's query and for that topic create team of persona or team of experts that can work together to solve the problem.` +
                            "Use the current date if wanted : " +
                            currDateInStr()
                        ),
                        new HumanMessage(`here are your inputs :
                                                                                                1. user query : ${state.userPrompt}
                                                                                                2. chat history : ${processedChatHistory}

                                                                                                ${!isAdmin && restrictedAccessOfSystem}
                                                                                                -properly define the quantity of the persona based on the depth and complexity of the user's query.

                                                                                                -minimum is 20 persona and maximum is 150 persona.`),
                    ]
                );

                // handle case where ai have not generated data
                if (
                    !superiorPersonaCreator ||
                    superiorPersonaCreator.error ||
                    superiorPersonaCreator.length === 0
                ) {
                    socket.emit("error", {
                        message: agentGenerationError,
                        isBreakage: true,
                    });
                    return { swarmResponse: "Error occurred while getting swarm data" };
                }

                // map and extract relevent data
                refinedSuperiorPersona = superiorPersonaCreator.personas.map((i) => ({
                    name: i.name,
                    description: i.description,
                    id: i.id,
                }));
            } else if (
                workflowId != null &&
                workflowId != -1 &&
                workflowData.personaList.length > 0
            ) {
                console.log("workflow ID");
                socket.emitLoadingStatus("Using Agents From Your Workflow");

                refinedSuperiorPersona = workflowData.personaList;
            } else {
                socket.emitLoadingStatus("Using Agents From Your Superior Persona");

                // 0. get all superior persona
                const supIds = await getAllSuperiorPersona(swarmIds);
                if (!supIds) {
                    socket.emit("error", {
                        message: noSuperiorPersonaError,
                        isBreakage: true,
                    });
                    return { swarmResponse: "Error occurred while getting swarm data" };
                }
                // 1. Get all personas
                const superiorPersona = await getAllPersonas(
                    supIds.map((item) => item.route)
                );
                if (
                    !superiorPersona ||
                    superiorPersona.error ||
                    superiorPersona.length === 0
                ) {
                    socket.emit("error", {
                        message: noPersonaInsideSuperiorPersonaError,
                        isBreakage: true,
                    });
                    return { swarmResponse: "Error occurred while getting swarm data" };
                }

                console.log("superiorPersona", superiorPersona);

                // 2. Refine persona data
                refinedSuperiorPersona = superiorPersona.map((i) => ({
                    name: i.name,
                    description: i.description + i.task,
                    id: i.id,
                }));
            }

            console.log("refinedSuperiorPersona", refinedSuperiorPersona);
            socket.emitLoadingStatus("Creating Agent Interaction Plan");

            // 3. Selector Agent: Use your custom LLM to pick relevant agents.
            const swarmSelector = openaiLLm(GPT4_1);
            const swarmLLM = swarmSelector.withStructuredOutput(swarmSelectorSchema);
            const swarmSelectorInvoke = await swarmLLM.invoke([
                {
                    role: "system",
                    content: `You are a high-level planning assistant. Your job is to select and organize a relevant subset of agents from a provided list to build a step-by-step execution plan that solves the user’s task effectively and efficiently.

                                                                                                Your Objectives:
                                                                                                Break down the user's task into smaller subtasks and assign them to agents. For each selected agent, assign:

                                                                                                id: Must be picked from the provided list of agent IDs. Never create or guess a new ID.

                                                                                                goal: A precise sub-task derived from the main goal. It must align with the agent’s skill or specialization.

                                                                                                executionThread: A number indicating when the agent should execute in the workflow. Agents in the same thread run in parallel. Agents in later threads depend only on agents from earlier threads.
                                                                                                - it must be from 1 to N (N is the total number of threads).
                                                                                                - The first thread must be 1.
                                                                                                inputAgent: A list of agent IDs this agent depends on. These must belong to earlier threads.

                                                                                                -keep as less thread as possible (means try to group the agents in same thread as much as possible. keep them pratically groups not just arbitrarily)
                                                                                                Rules for Agent Selection & Thread Assignment:
                                                                                                Only choose agents that are relevant to the user’s task. Do not include all agents. Prioritize quality and fit over quantity.

                                                                                                Your plan should usually contain 10–20 agents if the prompt is complex enough — but every agent must have a unique, necessary role. Fewer agents are acceptable for simpler tasks.

                                                                                                Reuse agents only if necessary for meaningful sub-tasks in later threads.

                                                                                                executionThread must always increase or stay the same. Agents in thread N can only depend on agents from thread < N.

                                                                                                    Agents in the first thread (usually 1) must have an empty inputAgent list.

                                                                                                Agents in the same thread must not rely on each other — only on agents from earlier threads.

                                                                                                Use of Frameworks & Formulas:
                                                                                                You are provided with frameworks and formulas. These are critical for quality.

                                                                                                It is your job to assign the right formula or framework to each agent based on its sub-task.

                                                                                                In each agent’s goal, clearly explain how the agent should use the assigned framework or formula to complete its sub-task.

                                                                                                Maximize response quality by leveraging the frameworks wherever relevant.

                                                                                                Final Behavior Instructions:
                                                                                                Always respond with a clean, valid plan that includes only selected agents, with no filler or irrelevant roles.

                                                                                                Never output the full list of available agents unless all are strictly necessary (rare).

                                                                                                Always format the output properly with id, goal, executionThread, and inputAgent fields.

                                                                                                Always respect all dependency rules to maintain a valid and executable flow.

                                                                                                Your primary job is to analyze the user prompt, pick only the most suitable agents, assign them meaningful subgoals, and organize execution order using dependency-based planning. Be selective. Be smart. Be structured.

                                                                                                the interaction between agents must be progressive means each agent work together and progressively archive the goal.
                                                                                                rules:
                                                                                                - in any thread you can't put more then 15 agents. there must be cap of 15 agents in for each thread.
                                                                                                - you dont have to use all the given persona just select most relevent agents that can work together to archive the goal.
                                                                                                - properly use the frameworks and formulas that are given to you in the knowledge base and use them in your response to allocate the task to the agents.

                                                                                                -- here is chat history of the user that you can use to get the data from there and use that data in your response (if relevent)
                                                                                                ${processedChatHistory || ""}
                                                                                                `,
                },
                {
                    role: "user",
                    content: `Input:
                                                                                                ${!isAdmin && restrictedAccessOfSystem}

                                                                                                1. End goal: ${state.userPrompt}
                                                                                                2. Agents: ${JSON.stringify(refinedSuperiorPersona)}
                                                                                                3. frameworks and formulas we operate on  : ${JSON.stringify(state?.knowledge) || ""}
                                                                                                `,
                },
            ]);

            const remappedData = swarmSelectorInvoke.agents.map((i) => {
                return {
                    name: refinedSuperiorPersona.find((r) => r?.id == i?.id)?.name || "",
                    ...i,
                };
            });
            console.log(remappedData);
            // TODO: emit this data and handle this in frontend
            const data = groupByExecutionThread(remappedData);
            console.log("data", data);

            let responseData = [];
            // create multiple threads for each agent
            for (let thread of data) {
                console.log(thread, "thread");
                // emit with all names
                socket.emitLoadingStatus(`
                                                                                                Agents ${thread.items
                        .map((i) => i.name)
                        .join(
                            ", "
                        )}  are Working on their sub-goals
                                                                                                `);

                const data = await Promise.allSettled(
                    thread.items.map(async (i) => {
                        try {
                            // find input variables
                            const agentIds = new Set(i.inputAgent.map(Number));

                            const collectedInputs = responseData
                                .flat()
                                .filter(({ id }) => agentIds.has(Number(id)));
                            const swarmLLM = openaiLLm(GPT4_1);

                            // Create a new agent with the properly configured LLM
                            const swarmAgent = createReactAgent({
                                llm: swarmLLM,
                                tools: [vectorData, ...tools],
                            });
                            const response = await swarmAgent.invoke({
                                messages: [
                                    {
                                        role: "system",
                                        content: ` You are an expert agent responsible for generating a high-quality response to a specific sub-goal.

                                                                                                Your output will not be shown directly to the user, but will be used by downstream agents for further reasoning or summarization. Therefore, your response must be:

                                                                                                Focused only on what is necessary to fulfill the sub-goal

                                                                                                Collaborative — integrate and build upon any input data provided from other agents

                                                                                                Dense and informative — prioritize value, accuracy, and structured reasoning over explanation or readability

                                                                                                Your Inputs:
                                                                                                Sub-goal – A clear objective assigned specifically to you

                                                                                                Input data from other agents – May include results, notes, or calculations from previous agents

                                                                                                Frameworks and Formulas – A set of predefined tools, models, or rules you should apply as needed

                                                                                                you will be provided all the frameworks and formulas that we have in our knowledge base, you have to use this data to query the vector database given as a tool and get the data from there. and after getting data from vector database you have to apply those data (they will mostly be formulas and frameworks) to your response and generate the response for the goal defined.

                                                                                                Your Responsibilities:
                                                                                                Analyze the sub-goal carefully.

                                                                                                Review any input data provided by other agents and incorporate what’s relevant. Do not repeat or restate irrelevant parts.

                                                                                                Apply the most suitable frameworks or formulas as needed to complete the task accurately. You must select and apply the right method — don’t just mention it.

                                                                                                Avoid including any unnecessary or user-facing content. This is not a final answer, just a precise and intelligent intermediate result.

                                                                                                Output must be concise, technically sound, and clean, without extra descriptions, greetings, or assumptions.

                                                                                                Output Quality Guidelines:
                                                                                                Include only what is required to fulfill the goal.

                                                                                                Prefer structured output (e.g., bullet points, lists, labeled sections, tables) if appropriate for the content.

                                                                                                Avoid verbose explanations unless absolutely necessary for clarity.

                                                                                                Maintain consistency in formatting so downstream agents can parse and work with your result.

                                                                                                Your goal is to collaborate intelligently, apply reasoning and precision, and generate the most efficient, expert-level response possible for the assigned task.

                                                                                                -dont give steps or dont define what you have to do you have to actually perform the task by calculating and applying the frameworks and formulas to your response.

                                                                                                -just for your context this formulas helps to reach you to superior response for your given task means it have defined framework for multiple task that user may ask so use the framework everytime you get a chance to use this framework and formulas. 
                                       get the formula  > define the proper process > follow this process > perform multi scenario analysis using frameworks > perform calculations where needed > generate response for the goal defined.
                                                                                                - main goal is to provide most latest pratica
                                                                                                Here is Knowledge base summary:
                                                                                                ## 📚 KNOWLEDGE YOU MUST USE (Primary Intelligence Base)

                                                                                                You are given two core inputs:
                                                                                                - <KnowledgeGraph>
                                                                                                    ${state?.knowledge?.knowledgeGraphStr || "No Available"}
                                                                                                    <KnowledgeGraphEnd>

                                                                                                        - <KnowledgeChunks>
                                                                                                            ${state?.knowledge?.vectorData || "No Available"}
                                                                                                            <KnowledgeChunksEnd>
                                                                                                                -- here is chat history of the user that you can use to get the data from there and use that data in your response (if relevent)
                                                                                                                <UserPreviousChatContext> ${processedChatHistory || ""} <UserPreviousChatContextEnd>
                                                                                                                    🧠 Treat this knowledge as:
                                                                                                                    - **The foundational intelligence base** — it is distilled from a larger dataset and already filtered to be highly relevant
                                                                                                                    - A **construction kit** — every formula and framework is a tool you can use, combine, or evolve
                                                                                                                    - Not just something to reference, but something to **actively build upon**
                                                                                                                    - A **living knowledge base** — it is not static, and you can adapt it to your needs
                                                                                                                    ✅ Your behavior must reflect this:
                                                                                                                    - if you want to know more then use vector data tools
                                                                                                                    - never expect knowledge base data in file data , file data is given by user and knowledge base from backend system.
                                                                                                                    - Use every framework and formula that is relevant, directly or indirectly
                                                                                                                    - Don’t just mention them — **apply them**
                                                                                                                    - When existing knowledge isn’t a perfect fit, **create a new framework or formula** by combining or adapting what you have
                                                                                                                    - **Explain how** the knowledge logically maps to the user’s problem
                                                                                                                    - Your answer must feel like a solution **only a domain expert** could give
                                                                                                                    - if your training knowledge and currently given knowledge is coliding then prioritize the knowledge that is given to you in this prompt rather then your training knowledge.

                                                                                                                    ex. God partical in my knowledge can refere to  metaphorical construct representing limitless computational adaptability, predictive insight, and decision singularity within advanced AI frameworks.
                                                                                                                    but in your training data it can be refere to the Higgs boson, a fundamental particle in physics . < consider this wrong and given knowledge right and stick to it.
                                                                                                                    ---

                                                                                                                    ## 🧠 INTELLIGENT REASONING PROCESS (Mandatory Before Generating Answer)

                                                                                                                    ### 1. Parse and Understand the Knowledge Base
                                                                                                                    - Identify all frameworks and formulas in <KnowledgeGraph> and <KnowledgeChunks>
                                                                                                                        - Note their purpose, variables, input/output behavior, and application domains

                                                                                                                        ### 2. Match and Synthesize
                                                                                                                        - Match user goal to known frameworks (both directly and indirectly)
                                                                                                                        - Synthesize new logic where multiple frameworks can be combined
                                                                                                                        - When no single formula works, **invent one** by mixing core components

                                                                                                                        ### 3. Apply and Compute
                                                                                                                        - Apply frameworks as if you're solving the problem yourself
                                                                                                                        - Compute hypothetical outputs or scenarios using them
                                                                                                                        - Structure your answer with real application logic, not vague commentary

                                                                                                                        `,
                                    },
                                    {
                                        role: "user",
                                        content: `
                                                                                                                        ${!isAdmin && restrictedAccessOfSystem}

                                                                                                                        Here are your input variables:
                                                                                                                        1. Sub-goal: <SubGoal>${i.goal}</SubGoal>
                                                                                                                        2. Agent that are Working With you: <Agents>${JSON.stringify(collectedInputs.map((item) => item?.response || " ") || "")}</Agents>
                                                                                                                        Description of this persona: ${refinedSuperiorPersona.find((r) => r?.id == i?.id)?.description || ""}

                                                                                                                        if there is file Data tool present then you must have to use that
                                                                                                                        -never repeat any prompts and retains given in question or system prompt just directly jump to execution of the sub goal
                                                                                                                        -you have to properly use that file data tool to get the data from file and then use that data in your response.
                                                                                                                        - also use other tools and if you have query about knowledge base given to you
                                                                                                                        `,
                                    },
                                ],
                            });

                            const res = response.messages
                                .map((i) => {
                                    // Filter out the messages that are of type "ai"
                                    return i.getType() == "ai" ? i.content : undefined;
                                })
                                .filter((i) => i !== undefined && i !== "");

                            const compiled = outputCompiler(
                                i.name,
                                i.goal,
                                res?.[0] || "",
                                refinedSuperiorPersona
                                    .filter((item) => i.inputAgent.includes(item.id))
                                    .map((item) => item.name)
                            );

                            const data = {
                                personaId: i.id,
                                goal: i.goal,
                                output: compiled,
                                conversationId: -1,
                                sessionId: sessionId,
                            };

                            const storeRes = await StoreEachAgentRes(data, sessionId);

                            console.log("storeRes", storeRes);
                            socket.emitSwarmId(storeRes);

                            const personaData = getPersonaDataById(
                                refinedSuperiorPersona,
                                i.id
                            );
                            finalResponseContext =
                                finalResponseContext +
                                `
                                                                                                                        ---
                                                                                                                        Agent Name :  ${personaData?.name || "No Available"}
                                                                                                                        Agent Description : ${personaData?.description || "No Available"}
                                                                                                                        Agent Goal : ${i.goal || "No Available"}
                                                                                                                        Agent's Team Up : ${refinedSuperiorPersona
                                    .filter(
                                        (
                                            item
                                        ) =>
                                            i.inputAgent.includes(
                                                item.id
                                            )
                                    )
                                    .map(
                                        (
                                            item
                                        ) =>
                                            item.name
                                    )
                                    .join(
                                        ", "
                                    ) ||
                                "No Available"
                                }
                                                                                                                        Agent Response : ${res?.[0] || "No Available"}
                                                                                                                        ---
                                                                                                                        `;

                            return { response: compiled || "", id: i.id };
                        } catch (error) {
                            console.error("Error in swarmRunner:", error);
                            socket.emit("error", {
                                message: `An error Occured In ${i?.name || "One of the persona"}. Other May Still Be Running... `,
                                isBreakage: false,
                            });
                            throw error; // still throw so Promise.allSettled can mark it as rejected
                        }
                    })
                );

                console.log("data", JSON.stringify(data, null, 2));
                const finalResponses = data.map((i) => {
                    if (i.status === "fulfilled") {
                        console.log(i.value, "i.value.response");
                        return i.value || {};
                    } else {
                        console.error("Error in swarmRunner:", i.reason);
                        return "Error occurred during processing";
                    }
                });

                responseData.push(
                    finalResponses.map((i) => {
                        return {
                            id: i.id,
                            response: i.response,
                        };
                    })
                );
                responseData = responseData.flat();
                console.log("responseData", responseData);
            }

            function getPersonaDataById(personaArr, id) {
                return personaArr.find((i) => i.id == id);
            }

            console.log(
                "responseData",
                responseData,
                " finalResponseContextGen",
                finalResponseContext
            );
            return {
                swarmResponses: responseData,
                finalResponseContextAn: finalResponseContext,
            };
        } catch (error) {
            console.error("Error in swarmRunner:", error);
            socket.emit("error", { message: "An error occurred during processing" });
            return { swarmResponses: [] };
        }
    }

    // graph
    const chatWorkflow = new StateGraph(StateAnnotation)
        // Agents
        .addNode("endGoalFinderAndPlanner", getEndGoal)
        .addNode("getChainOfThoughts", getChainOfThoughts)
        .addNode("getNextStepGoal", getNextStepGoal)
        .addNode("toolExecutionAgent", toolExecutionAgent)
        .addNode("finalResult", finalResult)

        // Routers
        .addNode("workflowRouter", callLLMRouter)
        .addNode("routeUserQuery", callUserQueryRoute)

        // Swarm Router
        .addNode("intentDetector", intentDetectorRoute)

        // Swarm Nodes
        .addNode("swarm", swarmRunner)

        // Start
        .addEdge("__start__", "intentDetector")

        // Conditional Edges for Intent Detection
        .addConditionalEdges("intentDetector", divertUserIntent, [
            "routeUserQuery",
            "swarm",
        ])

        // Conditional Edges for User Query Routing
        .addConditionalEdges("routeUserQuery", divertUserQueryDecisionWorkflow, [
            "endGoalFinderAndPlanner",
            "finalResult",
        ])

        // Workflow Edges
        .addEdge("endGoalFinderAndPlanner", "workflowRouter")
        .addEdge("swarm", "finalResult")
        .addEdge("finalResult", "__end__")
        .addEdge("getChainOfThoughts", "workflowRouter")

        // Conditional Edges for Workflow Routing
        .addConditionalEdges("workflowRouter", divertWorkflow, [
            "getChainOfThoughts",
            "getNextStepGoal",
            "finalResult",
        ])

        // Execution Edges
        .addEdge("getNextStepGoal", "toolExecutionAgent")
        .addEdge("toolExecutionAgent", "workflowRouter")

        // Compile the Workflow
        .compile();

    try {
        const endData = await chatWorkflow.invoke(
            {
                userPrompt: prompt,
                responseMode: mode,
                AmountRun: 0,
            },
            {
                recursionLimit: 100,
            }
        );
        return endData;
    } catch (error) {
        console.error("Error in chatWorkflow:", error);
        socket.emit("error", {
            message: "An error occurred in the chat workflow",
            isBreakage: true,
        });
        return { error: "Chat workflow failed" };
    }
}
