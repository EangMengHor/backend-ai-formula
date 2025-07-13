import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { extractWrappedStrings, wrapWithRetry } from "../../../libs/utils.js";
import { decSchema } from "../../../Schema.js";
import { GPT4_1 } from "../llmModels.js";
import { openaiLLm } from "../llms.js";
import { fileDataVector, knowledge, textAda002 } from "../../../constants.js";
import { toolCapability } from "../chat/SYSTEM_PROMPT.js";
import { queryPinecone } from "../../pineconeStore.js";
import pLimit from "p-limit";
import { getRedisData, setRedisData } from "../../../db/redis.js";
import sanitizeUnicode from "../../../libs/sanitizer.js";

export class knowledgeAgent {
    constructor({ prompt, socket, longChatMemory = "", sessionId = "", isFileData = false, fileDataNamespace = "", options = { isPlanEvaluationNeeded: true }, systemPrompts = {
        isPlannerPrompt: [],
        plannerPrompt: []
    } }) {
        this.prompt = prompt;
        this.socket = socket;
        this.longChatMemory = longChatMemory;
        this.options = options;
        this.systemPrompts = systemPrompts;
        this.sessionId = sessionId;
        // plan related variables
        this.planner = "";
        this.frameworksUsed = [];
        this.isPlanNeededResult = false;
        this.finalVectorKnowledge = ""
        // wrap instance method with retry logic
        this.isPlanNeededWithRetry = wrapWithRetry(this.isPlanNeeded.bind(this), 3, 1000);
        this.planWithRetry = wrapWithRetry(this.plan.bind(this), 3, 1000);
        this.knowledgeWithRetry = wrapWithRetry(this.getVectorStoreData.bind(this), 3, 1000);
        this.fileData = "-"
        this.isFileData = isFileData;
        this.fileDataNamespace = fileDataNamespace

        // post processing var
        console.log(this.fileDataNamespace, "is here 132u84o8912u")
    }

    async init() {
        this?.socket?.emitLoadingStatus("Creating Plan");

        try {
            const isPlanNeeded = (this.options?.isPlanEvaluationNeeded) ? await this.isPlanNeededWithRetry() : false;
            this.isPlanNeededResult = isPlanNeeded;

            if (this.isPlanNeededResult) {

                if (this.isFileData) {
                    await this.getFile();
                }
                const plan = await this.planWithRetry();
            }
            else {
                const redis = await getRedisData(`knowledge-${this.sessionId}`)
                if (redis) {
                    this.finalVectorKnowledge = redis
                }
            }

            this.socket?.emitLoadingStatus("Plan Created, Gathering Knowledge");
            const vectorStoreData = await this.knowledgeWithRetry({ docSize: 50 });
            console.log("Vector Store Data:", vectorStoreData);
            this.finalVectorKnowledge = vectorStoreData;
            await setRedisData({
                key: `knowledge-${this.sessionId}`,
                value: this.getRAGKnowledge(),
                expiryInSeconds: 60 * 60
            })
            return {
                isPlanNeeded: this.isPlanNeededResult,
                planner: this.planner,
                frameworksUsed: this.frameworksUsed,
            }
        } catch (err) {
            console.error("Retrying isPlanNeeded failed:", err);
            return { isPlanNeeded: false, planner: "", frameworksUsed: [] };
        }
    }

    async getFile() {
        if (this.isFileData) {

            const ns = this.fileDataNamespace || "";

            const dataRetryFn = wrapWithRetry(
                async function () {
                    try {

                        const pineConeData = await queryPinecone(
                            "file data",
                            50,
                            {
                                indexName: fileDataVector,
                                namespace: ns || "",
                                embeddingModel: textAda002,
                            }
                        );

                        if (!pineConeData || pineConeData.length == 0) {
                            throw new Error("no data found!")
                        }
                        const fileNames = []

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
                        return res
                    } catch (error) {
                        throw new Error(error.message)
                    }
                },
                5,
                1000
            )

            const data = await dataRetryFn()
            console.log(`[knowledge agent] is having file`, data)
            this.fileData = data
        }
    }


    getRAGKnowledge() {
        console.log(this, "asoklh3984")
        return ` here is the knowledge that you can use for this plan <knowledge> ${this.finalVectorKnowledge}</knowledge> you dont have to just dump this into any problem ,you have to understand this knowledge and prompt and they intelligently embed this into response. you are not retriever from this framework rather you utilize and ingist every part and create most superior response with applying.`
    }

    getPlan() {
        return `here is plan that you need to follow that i created : ${this.planner || "no plan"}`
    }


    async isPlanNeeded() {
        try {

            const llm = openaiLLm(GPT4_1)

            const withStructuredResponse = llm.withStructuredOutput(decSchema)
            const planDec = await withStructuredResponse.invoke([
                new SystemMessage(`you will be given question and chat memory (if any) use that and analyze the complexity of expected answer in range of floating point number from 0 to 1`),
                new HumanMessage(`prompt : ${this.prompt} `),
                new HumanMessage(`chat memory : ${this.longChatMemory || "not available dont mention anything just skip this and response with whatever you have."} where last element is the latest message`),
                ...(this.systemPrompts.isPlannerPrompt || [])
            ]);

            console.log(planDec, "planDec");
            if (typeof planDec.dec !== "number" || isNaN(planDec.dec)) {
                throw new Error("Invalid response from LLM, expected a number for complexity.");
            }

            const isPlanNeeded = planDec.dec > 0.5; // Adjust threshold as needed

            return isPlanNeeded;
        } catch (error) {
            console.error("Error inside isPlanNeeded:", error);
            throw error;
        }
    }

    async plan() {
        try {
            console.log("Generating plan for prompt:", this.prompt);
            this.socket?.emitLoadingStatus("Generating Plan");
            const agent = openaiLLm(GPT4_1)
            console.log("[file] is here :", this.isFileData ? `here is file data : ${this.fileData}` : '-');
            const planner = await agent.invoke([
                new SystemMessage(`you will be given a query and you have to plan the steps that needed to be taken in order to solve this query`),
                new SystemMessage(`you will be given query and all the frameworks and formula , your plan must be pratical and not just dumping the frameworks, for everything , means you have to intelligently decide which frameworks and formulas that are needed . and then embed the application of that framework in plan`),
                new SystemMessage(`make sure that you are just generating plan and not the final answer`),
                new SystemMessage(`you only have to define which frameworks to be used (if any ) how to get realtime data and plan the structure such way that it not just dump the frameworks and formulas rather plan on applying , embedding the frameworks and formulas in the plan(means dont explain how to do it  , just do it kind of plan)`),
                new SystemMessage(`with planning you also have to select all the frameworks and formulas that are needed for this plan , only use names and cap length is 100 frameworks and formulas`),
                new SystemMessage(` make sure not over plan that means if the problem is simple then you can give simple plan but when you think that there can be indepth embedding and ingistment of frameworks then you can give more robust and clean plan, point is not to make everything a complex problem and creating unnessary plan`),
                new SystemMessage(`framework and formula graph : ${knowledge} make sure to use name of the framework rather then ID. this knowledge that i gave you is not list of things that you have to dump into the response rather your job is to intelligently decide which frameworks and formulas are needed for this query and then embed them in the plan`),

                new SystemMessage(`directly start creating plan nothing else no closing or opening node just steps without index seperated by '-' and it's ok if you dont have me full sentence just make it raw sentence steps.`),
                new SystemMessage(`when you are using any frameworks in the plan they wrap them inside  <|frameworkName or formula name|> so it can be extracted`),
                new SystemMessage(`dont add any new sections ,just plan`),
                new SystemMessage(`start by 'to make ...' or 'to perform...'   or something to acknowledge the plan is being generated for given query, `),
                new SystemMessage(`make sure your core focus is not to just dump the frameworks and formulas, rather it is to solve the user's query but adding the frameworks intelligently , so the prompt that user enter is most priority and properly obey the prompt and work exactly on that.`),
                new SystemMessage(`testing evaluation : this are the list of things that are detected in your response after testing you as a agent
                    1. you are not understanding whole query rather picking small part of that query as a starter acknowledgement
                    2. rather then creating plan on how to solve that you are just solving that , you have to plan on which frameworks to pick what will be workflow, what will be end outcome(like after that we have  ... something) , 
                    3. you are adding unnecssary section called "frameworks and formulas used" or called  not needed this is extra section that is not needed , just plan , dont include that outro section which list all the frameworks and formulas

                    4. for some simple query like 'search internet ....' or something more straigh forward you are not focusing on creating plan that directly provides that , again the goal is not to dumpthe frameworks and formulas rather to make the robust , to the point solution
                    5. when some users have entered "use all frameworks " or "use all modules" or something similar then you are over complicating the plan , it must be intelligently designed ,and all frameworks must be embedded intelligently rather then just dumping them in the response
                    6. your plan is not that much practical to be applied , you are creating unnecessary tasks , make it such way that it outlines how response should look like, rather then just dumping large unnecessary steps
                    7. constant un necessary behaviour is seen that when user enter any quality like 1000 or 900 then your plan is justifying that quality, and final response is taking higher latency to be served after you, so rather then complete quantity response you can just instruct the final agent to perform the quantity user mentioned. because it is not making sense to justifying the quality as a planner agent. 
               `),
                new SystemMessage(`never generate anything other then plan  like other sections  like 'frameworks and formulas to be embedded'`),
                new SystemMessage(`to scale up your context , you are given the capability of the system, so if you detect that user is refering to something from that then continue with that ex. if user try to search on internet for something or implicitly it requires search then include that   -there has to be latent intent detection in your plan where you understand the prompt and try to mix the following tools 
                [search internet,use uploaded files (if mentioned) , use deep research, use vector store to query the frameworks where needed  , use knowledge block which are attached, use long term memory ] dont force this always , if this kind of instruction includes in prompt then you should be aware that final agent have this capability:`),
                new SystemMessage(`the frameworks and knowledge is hyper advanced so there is not always the case where we just hard code the framework and formula for every application and just create some workflow kind of thing for user where we arrange the framework and formula, rather then this , you a s a planner agent has to understand frameworks and user's problem and then apply those framework to generate plan, it can create new framework or formula to solve the problem like creating highly intelligent frameworks to solve the user's prompt, it can shrink down context for final agent to work on, it can provide complete workflow solution etc.  to final agent. so point is , we dont just need to rearrage the frameworks for every task,make your self highly dynamic and intelligent using those framework, you can assume that final agent will have all the context of frameworks you mentioned. you have to make your self intelligent and add the another layer of intelligence to solve the problem rather then just dumping the general steps, you must be thinking ahead and creating hyper granular, frameworks rooted plan. only use 20 framework at most , `),
                new HumanMessage(`Prompt : ${this.prompt}`),
                new HumanMessage(`chat memory : ${this.processedChatHistory}`),
                new SystemMessage(this.isFileData ? `here is file data : ${sanitizeUnicode(this.fileData)}` : '-'),
                ...(this.systemPrompts.plannerPrompt || [])
            ]);

            // for await (const mess of planner) {
            //     if (mess?.content && mess?.content !== "") {
            //         console.log("Plan content received:", mess.content);
            //         // this.socket?.emitPlan(mess.content);
            //     }
            //     this.planner += mess.content;
            // }

            console.log(`[knowledgeAgent] Plan generated successfully:`, this.planner);
            console.log(this.planner, "planner.plan", extractWrappedStrings(this.planner));
            this.planner = planner.content || "";
            this.frameworksUsed = extractWrappedStrings(this.planner);

            this.socket?.emitLoadingStatus("Plan Generating, working ahead !");
            return {
                planner: this.planner,
                frameworksUsed: this.frameworksUsed,
            };
        } catch (error) {
            console.error("Error in plan method:", error);
            throw new Error(`Knowledge Agent plan method error: ${error.message}`);
        }
    }

    async getVectorStoreData({ docSize = 30 }) {
        try {
            const limit = pLimit(20); // Limit to 20 concurrent requests
            this.socket.emitLoadingStatus("Gathering Knowledge from ARX");
            // ✅ Deduplicate framework names globally
            const uniqueFrameworks = Array.from(new Set(this.frameworksUsed.filter(Boolean)));
            console.log("Unique frameworks to query:", uniqueFrameworks);
            let vectorResults = await Promise.all(
                uniqueFrameworks.map((name) =>
                    limit(async () => {
                        try {
                            const vectorEmbedding = await queryPinecone(name, docSize);
                            console.log(`Results for framework ${name}:`, vectorEmbedding);
                            return vectorEmbedding;
                        } catch (error) {
                            console.error(`Error querying Pinecone for ${name}:`, error);
                            return null;
                        }
                    })
                )
            );

            console.log("All Pinecone query results:", vectorResults);

            const uniquePageContents = new Set();
            const filteredVectorResults = vectorResults.map((item) => {
                if (!item) return [];

                return item.filter((i) => {
                    if (!i?.pageContent) return false;
                    if (uniquePageContents.has(i.pageContent)) return false;
                    uniquePageContents.add(i.pageContent);
                    return true;
                });
            });

            const finalVectorData = filteredVectorResults
                .filter((result) => result.length > 0)
                .map((item, index) => {
                    const category = item[0]?.metadata?.category || "Unknown Category";
                    const tags = item[0]?.metadata?.framework?.join("#") || "No Tags";

                    let gathered = `<Topic ${index}> \n Category Of Data : ${category} \n Tags : ${tags}`;

                    gathered += item
                        .map((i) => `\n\n <Chunk> ${i.pageContent}<ChunkEnd>`)
                        .join("");

                    gathered += `\n\n <TopicEnd ${index}>`;
                    return gathered;
                })
                .join("\n\n");

            return finalVectorData;

        } catch (error) {
            console.error("Error in getVectorStoreData method:", error);
            throw new Error(`Knowledge Agent getVectorStoreData method error: ${error.message}`);
        }
    }

}
