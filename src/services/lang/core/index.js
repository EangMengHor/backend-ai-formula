import { Annotation } from "@langchain/langgraph";
import { userContext } from "./context";
import { getEndGoal } from "./chatModules/deepThinking/getEndGoalAgent";

async function chatCore({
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
}) {
    try {



        // chat context
        const contextObject = new userContext({
            userId: reqUserId,
            socket,
            sessionId: sessionId,
            collectionIds: collectionIds,
            prompt,
            workflowId: workflowId,
            isAdmin: isAdmin
        })

        const context = await contextObject.compileUserContext();
        console.log("context", context);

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

            citations: Annotation, // Array: Citations for the process

            // new COT
            cot: Annotation, // Array: Chain of thoughts for the process
        });

        // graph
        const chatWorkflow = new StateGraph(StateAnnotation)
            // Agents
            .addNode("endGoalFinderAndPlanner", (state)=>context.wrapUserContext(getEndGoal))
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


    } catch (error) {
        console.error("Error in chatWorkflow:", error);
        socket.emit("error", {
            message: "An error occurred in the chat workflow",
            isBreakage: true,
        });
        return { error: "Chat workflow failed" };
    }

}