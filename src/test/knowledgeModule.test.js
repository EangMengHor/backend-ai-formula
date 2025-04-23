import { getKnowledge } from "../services/knowledge/getKnowledgeModule.js";
import { runMultipleAIEvals } from "./testScripts/moduleTest.js";

runMultipleAIEvals({
    times: 50,
    moduleFn: getKnowledge,
    stateGenerator: `Your company faces a sudden data breach, new legal requirement, and logistics disruption all at once. Draft 
how a decision support system could coordinate expert teams, simulate mitigation options, and recommend 
which actions to prioritize, including decision logs and impact forecasts.`,
    logPath: './logs/endgoal/',
});