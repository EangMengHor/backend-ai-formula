export const errorPlaceholder = `Error occurred : `;
export const suggestNewChat = `Please Create New Chat Thread`;
// knowledge error (step 1 main)
export const knowledgeError = `${errorPlaceholder} Error In Gathering Knowledge For This Query. ${suggestNewChat}`;

// end Goal generation 
export const goalGenerationError = `${errorPlaceholder} Error In Generating Goal For This Query. ${suggestNewChat}`;

// can't generate next step's goal
export const nextGoalGenerationError = `${errorPlaceholder} Error In Generating Next Step's Goal For This Query. ${suggestNewChat}`;

// error in chain of thoughts
export const chainOfThoughtsError = `${errorPlaceholder} Error In Generating Chain Of Thoughts For This Query. ${suggestNewChat}`;

// error can't execute goal
export const goalExecutionError = `${errorPlaceholder} Error In Executing Goal For This Query. ${suggestNewChat}`;

// error in final report generation
export const finalReportGenerationError = `${errorPlaceholder} Error In Generating Final Answer For This Query. ${suggestNewChat}`;

// error : agent can't decide next step
export const agentDecisionError = `${errorPlaceholder} Error In Deciding Next Step For This Query. ${suggestNewChat}`;

// swarm

// can't generate agents 
export const agentGenerationError = `${errorPlaceholder} Error In Generating Agents For This Query. ${suggestNewChat}`;

// no superior persona found
export const noSuperiorPersonaError = `${errorPlaceholder} No Superior Persona Found For This Query. ${suggestNewChat}`;

// no persona inside superior persona
export const noPersonaInsideSuperiorPersonaError = `${errorPlaceholder} No Persona Found Inside Superior Persona For This Query. ${suggestNewChat}`;