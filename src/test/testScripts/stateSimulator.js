import { chat } from "../../services/lang/chat/main";

const defaultData = {
    knowledge: null,
    userQueryRouterDecision: null,
    userPrompt: null,
    endGoal: null,
    chainOfThoughts: null,
    nextStepGoal: null,
    nextStepResponse: null,
    messages: null,
    finalResponse: null,
    routerDecision: null,
    vectorDataBase: null,
    nextGoalData: [],
    nextStepResponses: [],
    workflowExecution: [],
    responseMode: null,
    QuickExecutionResponse: null,
    fileData: null,
    routerDecisionReason: null,
    swarmDecision: null,
    swarmResponses: null,
    finalResponseContextAn: null,
};

export default function createStateAnnotation(data = defaultData) {
    const mergedData = { ...defaultData, ...data };
    
    return mergedData;
}
