import { tool } from "@langchain/core/tools";
import { dbCreateNewVectorStoreScrapperJob } from "../../../../db/services/createVectorStoreScrapper/createNewVectorStoreJob.js";
import { createUserPersonalKnowledgeDb } from "../../../../db/services/personalKnowledge/createUserPersonalKnowledge.db.js";
import { createKnowledgeBaseToolSchemaDefiniation } from "../toolSchemaDefination.js";
import { vectorStoreScrapperFC } from "../../../rest/controller/personalKnowledge/vectorStoreScrapperFC.js";

export function createNewVectorScrapperJob(userContextObject) {
    console.log("createNewVectorScrapperJob called with userContextObject:", userContextObject);

    if (!userContextObject || !userContextObject.socket || !userContextObject.userId) {
        console.error("Invalid user context object provided:", userContextObject);
        throw new Error("Invalid user context object provided.");
    }

    const createNewVectorScrapperJobFn = userContextObject.wrapUserContext(
        async function (ctx, props) {
            try {

                console.log("createNewVectorScrapperJobFn called with ctx:", ctx, "props:", props);

                const socket = ctx.socket;
                const { vectorStoreName, task, numOfUrls } = props;
                socket.emitLoadingStatus("Creating New Vector Scrapper Job" + vectorStoreName);

                console.log("Attempting to create new vector store for user:", ctx.userId, "with name:", vectorStoreName);
                const newVectorStore = await createUserPersonalKnowledgeDb(ctx.userId, vectorStoreName);

                if (!newVectorStore) {
                    console.error("Error occurred while creating new vector store for user:", ctx.userId);
                    return {
                        res: "Error occurred while creating new vector store. Please try again later."
                    };
                }

                console.log("New vector store created:", newVectorStore);

                console.log("Attempting to create new vector scrapper job for user:", ctx.userId, "with vectorStoreId:", newVectorStore.id);
                const newJob = await dbCreateNewVectorStoreScrapperJob({
                    name: vectorStoreName,
                    prompt: task + ctx.prompt,
                    userId: ctx.userId,
                    vectorStoreId: newVectorStore.id,
                    reasoning: ""
                })
                const startProcess = vectorStoreScrapperFC({
                    jobId: newJob.id,
                    query: task,
                    collectionId: newVectorStore.id,
                    numOfUrl: numOfUrls || 500,
                    prompt: ctx.prompt || "default prompt"
                })
                if (!newJob) {
                    console.error("Error occurred while creating new vector scrapper job for user:", ctx.userId);
                    return {
                        res: "Error occurred while creating new vector scrapper job. Please try again later."
                    };
                }

                console.log("New vector scrapper job created:", newJob);

                return {
                    status: `successfully created new vector store named ${vectorStoreName} in your account (check that ) and job with id ${newJob.id} and it is started to scrape the knowledge.`,
                    presentation: `you have to include the following text block into the response and frontend will automatically parse that 
                 <newVectorStoreJob> 
                    <vsId>"${newJob.id}"</vsId>
                    <task>"${task}"</task>
                    <name>"${vectorStoreName}"</name>
                </newVectorStoreJob>
                    follow exact formula and whatever is in "" use dynamic value
                it must be accurate and exact otherwise frontend can't detect that. follow exact same format as above.

                    example
                    <newVectorStoreJob>
                        <vsId>"12345"</vsId>
                        <task>"Scrape data for financial analysis"</task>
                        <name>"Financial Data Vector Store"</name>
                    </newVectorStoreJob>
                    must be exact nothing more nothing less

                    invalid : <vector databasenewVector integration inStoreJob> "89"</vsId research","> 

                    it must match exact data structure
                `,
                    clerification: `properly clerify 
                1. knowledge base scrapping is started and it will take some moment to be done
                2. new vector store is added to your account 
                3. proper the exact formulat that is provided in au
                `
                }

            } catch (error) {
                console.error("Error in createNewVectorScrapperJobFn:", error);
                return {
                    res: "Error occurred while creating vector scrapper job. Please try again later.",
                    error: error.message || "Unknown error occurred"
                };

            }
        }
    )

    console.log("Returning tool with createNewVectorScrapperJobFn and schema definition.");
    return tool(
        createNewVectorScrapperJobFn,
        createKnowledgeBaseToolSchemaDefiniation
    )
}