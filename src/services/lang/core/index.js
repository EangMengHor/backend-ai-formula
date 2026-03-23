import { Annotation, StateGraph } from "@langchain/langgraph";
import { userContext } from "./context.js";
import { chainOfThoughts } from "./chatModules/ChainOfThoughts.js";
import { divertHeliosComplexityFlow, divertHeliosSelfImprovementFlow, divertUserFlowToVerbosity, divertUserIntent } from "./routers.js";
import { swarmRunner } from "./chatModules/agenticSimulation.js";
import { finalResult } from "./chatModules/finalResponse.js";
import { setRedisData } from "../../../db/connections/redis.js";
import { heliosContextCreation } from "./chatModules/helios/index.js";
import { HELIOSShortAnswer } from "./chatModules/helios/HELIOSShortAnswer.js";
import { HELIOSAuditPlanner } from "./chatModules/helios/audit/HELIOSAuditPlanner.js";
import { selfImprovement } from "./chatModules/helios/selfImprovement/self.js";
import { HELIOSNormalAudit } from "./chatModules/helios/audit/HELIOSNormalAudit.js";
import { summarizeCosts } from "./costLogger.js";
import { deductCredit } from "../../mtr/deductCredit.js";

export async function chatCore(
    prompt,
    sessionId,
    mode,   
    isSim = false,
    simIds = [],
    isAutoSim = false,
    workflowId = -1,
    socket,
    isAdmin,
    reqUserId,
    collectionIds,
    intentModel,
    request,
    persistantAgent = false,
) {
    try {
        // describe user's chat mode preference ("simulation","normal","deep thinking")
        const modeConfig = {
            isSimulationOn: isSim ? isSim : false,
            simulationIds: isSim ? simIds : [],
            isAutoSimulation: isAutoSim && isSim ? isAutoSim : false,
            mode: (intentModel?.includes("documentation") && mode == "helios" ? "quick" : mode) || "quick",
        }
        console.log("Mode Config:", modeConfig, request);
        // create user context object
        const contextObject = new userContext({
            userId: reqUserId,
            socket,
            sessionId: sessionId,
            collectionIds: collectionIds,
            prompt,
            workflowId: workflowId,
            isAdmin: isAdmin,
            modeConfig,
            conversationId: socket.conversationId,
            intentModel: intentModel || [],
            persistantAgent: persistantAgent
        })

        const data = await contextObject.compileUserContext();


        if (data && (data?.isExploiting || false)) {
            console.log("Exploiting user context, exiting chat workflow.");
            return;
        }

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

            // new
            citations: Annotation, // Array: Citations for the process

            // new COT
            cot: Annotation, // Array: Chain of thoughts for the process

            // simualtion config 
            userChatModeConfig: Annotation, // Object: Configuration for agentic simulation

            // helios Longs
            heliosWorkDone: Annotation, // Array: Helios work done steps

        });

        // wrapped function with user context
        const wrappedCotFn = contextObject.wrapUserContext(chainOfThoughts)
        const wrappedFinalFn = contextObject.wrapUserContext(finalResult)
        // helios nodes       
        const wrappedHeliosRunner = contextObject.wrapUserContext(heliosContextCreation)
        const wrappedHeliosShortAnswer = contextObject.wrapUserContext(HELIOSShortAnswer)
        const wrappedHeliosAuditPlanner = contextObject.wrapUserContext(HELIOSAuditPlanner)
        const wrappedHeliosSelfImprovement = contextObject.wrapUserContext(selfImprovement)

        // router
        const wrappedHeliosComplexityFlow = contextObject.wrapUserContext(divertHeliosComplexityFlow)
        const wrappedHeliosSelfImprovementFlow = contextObject.wrapUserContext(divertHeliosSelfImprovementFlow)

        // Swarm nodes  + HELIOS swarm nodes
        const wrappedSwarmRunner = contextObject.wrapUserContext(swarmRunner)
        const wrappedHeliosExeRunner = contextObject.wrapUserContext((user) => swarmRunner(user, "helios_exe"))
        // const wrappedHeliosAuditRunner = contextObject.wrapUserContext((user) => swarmRunner(user, "helios_audit"))
        const wrappedHeliosAuditRunner = contextObject.wrapUserContext(HELIOSNormalAudit)

        // deprecated for higher stability issues just for now
        const wrappedFlowVerbosityFn = contextObject.wrapUserContext(divertUserFlowToVerbosity)

        // graph
        const chatWorkflow = new StateGraph(StateAnnotation)
            .addNode("finalResult", wrappedFinalFn)
            // statis variable operations, dont require callback logic for some routers
            .addNode("intentDetector", () => { })
            .addNode("heliosComplexityBasedRouter", () => { })
            .addNode("heliosSelfImprovementRouter", () => { })

            .addNode("cotAgent", wrappedCotFn)
            .addNode("swarm", wrappedSwarmRunner)
            // helios node
            .addNode("heliosContextBuilder", wrappedHeliosRunner)
            .addNode("HELIOS_swarm_exe", wrappedHeliosExeRunner)
            .addNode("HELIOS_short_exe", wrappedHeliosShortAnswer)

            .addNode("heliosAuditPlanner", wrappedHeliosAuditPlanner)
            .addNode("HELIOS_swarm_audit", wrappedHeliosAuditRunner)

            .addNode("heliosPerformSelfImprovement", wrappedHeliosSelfImprovement)
            // .addNode("checkVerbosity", () => { })

            // workflow starts 
            .addEdge("__start__", "intentDetector")
            .addConditionalEdges("intentDetector", divertUserIntent, [
                "cotAgent",
                "swarm",
                "finalResult",
                "heliosContextBuilder",
            ])
            .addEdge("cotAgent", "finalResult")
            .addEdge("swarm", "finalResult")
            // helios workflow
            .addEdge("heliosContextBuilder", "heliosComplexityBasedRouter")
            .addConditionalEdges("heliosComplexityBasedRouter", wrappedHeliosComplexityFlow, [
                "HELIOS_short_exe",
                "HELIOS_swarm_exe"
            ])
            .addEdge("HELIOS_short_exe", "heliosAuditPlanner")
            .addEdge("HELIOS_swarm_exe", "heliosAuditPlanner")
            .addEdge("heliosAuditPlanner", "HELIOS_swarm_audit")
            .addEdge("HELIOS_swarm_audit", "heliosSelfImprovementRouter")
            .addConditionalEdges("heliosSelfImprovementRouter", wrappedHeliosSelfImprovementFlow, [
                "heliosPerformSelfImprovement",
                "finalResult"
            ])
            .addEdge("heliosPerformSelfImprovement", "finalResult")
            .addEdge("finalResult", "__end__")
            // .addEdge("finalResult", "checkVerbosity")
            // .addConditionalEdges("checkVerbosity", wrappedFlowVerbosityFn, [
            //     "finalResult",
            //     "__end__"
            // ])
            .compile();

        // invoke the graph
        await chatWorkflow.invoke(
            {
                userPrompt: prompt,
                responseMode: mode,
                AmountRun: 0,
                userChatModeConfig: modeConfig
            },
            {
                recursionLimit: 100,

            }
        );

        // deduct credits for MTR users 
        const isMTRUser = request.user?.type === "mtrUser";
        const userId = request.user.id;
        const serviceId = request.serviceId;
        const deduct = request.deductCredit;
        console.log("Deducting credits for MTR user:", userId, serviceId, deduct, isMTRUser);
        if (isMTRUser) {
            const ddct = await deductCredit(userId, serviceId, deduct);
        }
    } catch (error) {
        console.error("Error in chatWorkflow:", error);
        socket.emit("error", {
            message: "An error occurred in the chat workflow" + error.message,
            isBreakage: true,
        });
        return { error: "Chat workflow failed" };
    } finally {
        await setRedisData({
            key: `replayExpire:${sessionId || "defaultSession"}`,
            value: {
                sessionId: sessionId || "defaultSession",
            },
            expiryInSeconds: 60 * 60 // 1 hour
        });
        // Summarize and log costs
        console.log(`Finalizing chatCore for conversationId: ${socket.conversationId}`);
        await summarizeCosts(socket.conversationId);
    }
}