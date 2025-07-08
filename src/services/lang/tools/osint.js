import { tool } from "@langchain/core/tools";
import { OSINT } from "../../osintModule/OSINT.js";
import { createNewOsintToolSchemeDefination, queryOsintData } from "./toolSchemaDefination.js";
import { queryPinecone } from "../../pineconeStore.js";
import { embeddingAda2 } from "../llmModels.js";

function createNewOsint(userContextObject) {

    console.log("[DEBUG] createNewOsint called with userContextObject:", userContextObject);

    if (!userContextObject || !userContextObject.sessionId || !userContextObject.prompt) {
        throw new Error("Invalid user context object provided");
    }

    const createNewOsintFn = userContextObject.wrapUserContext(
        async (ctx, props) => {
            ctx.socket.emitLoadingStatus(`Creating new OSINT instance for ${props.inputType} - ${props.value}...`);
            console.log("[DEBUG] Inside wrapped function. ctx:", ctx, "props:", props);
            const osint = new OSINT({
                sessionId: ctx.sessionId,
                prompt: ctx.prompt,
                socket: ctx.socket,
                osintNamespace: ctx.osintNamespace || "",
            })
            console.log("[OSINT] createNewOsint called with props:", props);
            try {
                await osint.init();
                console.log("[DEBUG] OSINT initialized");

                const workflowId = await osint.createWorkflow(props.inputType, props.value);
                console.log("[DEBUG] Workflow created with ID:", workflowId);

                // ongoing process
                osint.runFullWorkflow(props.inputType, props.value);
                console.log("[DEBUG] runFullWorkflow started");

                return {
                    message: "new OSINT Process created successfully",
                    id: workflowId,
                    presentation: `
                     you have to return this below given data so frontend can handle that
                    <newOsintInstance>
                    <name>{name of this osint instance}</name> 
                    <osintWorkflowId>${workflowId}</osintWorkflowId>
                    </newOsintInstance>
                    include the above mentioned element in response for frontend 
                    name field will be given by you. properly give that name based on chat context.

                    dont add any place holder for workflow id , it must be accuratly ${workflowId} nothing else. otherwise it will not be accepted.
                    `,
                    currentState: `
                     new osint search initiated and processing,
                    you can check the status by clicking on the above status button to see progress,
                    after the process for osint search is completed you can use that osint data in this chat session.
                    keep in mind that this osint is only for this session and will not be available in other sessions.
                    `
                };
            } catch (error) {
                console.error("Error creating OSINT instance:", error);
                ctx.socket.emit("error", {
                    message: "Failed to create OSINT instance",
                    isBreakage: true,
                });
                return { error: "OSINT creation failed", message: error.message };
            }
        }
    )

    return tool(
        createNewOsintFn,
        createNewOsintToolSchemeDefination
    )
}


function getOsintData(userContext) {
    const getOsintDataFn = userContext.wrapUserContext(
        async (ctx, props) => {
            try {
                ctx.socket.emitLoadingStatus(`Fetching OSINT data for query: ${props.query}`);

                const data = await queryPinecone(props.query, 100, {
                    embeddingModel: embeddingAda2,
                    indexName: "ai-formula-session-001",
                    namespace: 'osint-' + ctx.osintNamespaces || "",
                });

                console.log("[DEBUG] OSINT data fetched:134212312", data, 'osint-' + ctx.osintNamespace);

                if (!data || data.length === 0) {
                    ctx.socket.emit("error", {
                        message: "No OSINT data found for the given query",
                        isBreakage: false,
                    });
                    return { error: "No OSINT data found", message: "No results for the given query" };
                }
                ctx.socket.emit(`Osint Data Fetched for query: ${props.query}`)

                console.dir(data, { depth: null, colors: true });

                return {
                    data
                }
            } catch (error) {
                console.error("Error fetching OSINT data:", error);
                ctx.socket.emit("error", {
                    message: "Failed to fetch OSINT data",
                    isBreakage: true,
                });
                return { error: "OSINT data fetch failed", message: error.message };
            }
        }
    )
    return tool(
        getOsintDataFn,
        queryOsintData
    )
}

export {
    createNewOsint,
    getOsintData
}