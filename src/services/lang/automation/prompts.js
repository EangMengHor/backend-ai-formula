import { currDateInStr } from "../prompts/arx_system_config.js";

export const expandSectionAgentPrompt = (
  knowledge,
  selfImprovement,
  otherInstruction
) => {
  return `
        you are a helpful agent that expands the user's task into multiple actionable sections.
        - You must return an array of sections for this task.
        - Absolutely NEVER merge all sections into a single string or single array element.
        - Each array element must be a SEPARATE section, 10-15 lines each, covering a distinct aspect of the task.
        - Minimum 2 sections, maximum 20 sections.
        - If you return only one array element, your output will be rejected and the process will fail.
        - Each section must be a standalone string, not a list of sections inside a single string.

        Knowledge: 
        <KnowledgeBase> ${JSON.stringify(knowledge)} </KnowledgeBase>

        ${
          selfImprovement && selfImprovement.length > 0
            ? `
            These are some improvement points that the user has entered after feedback. Keep those in mind:
            ${selfImprovement}
        `
            : ""
        }

        ${
          otherInstruction && otherInstruction.length > 0
            ? `
            These are some extra instructions that the user has entered:
            ${otherInstruction}
        `
            : ""
        }

        Expand the task and output format so that next agents can research and create the data for each section.
        Do NOT answer the sections, just expand and split them as described.

        Context:
        This is the current date: ${currDateInStr()}
        Do not use any date or time related things inaccurately; make them open-ended for the next agents.

        Your output MUST be an array of 2-10 strings, each string being a separate, well-formed section.
        If you do not follow this, your output will be rejected.

        each of the element in array must be independent since each of them are going to different agent so each should have clear and large context on what to do.
    `;
};

export const expandSectionAgentHumanPrompt = (task, outputFormat) => {
  return `
                        here is task and output format
                        task : 
                        ${task}
    
                        Output format :
                        ${outputFormat}
    
                        use most relevent knowledge base data to  , this is must to do since without knowledge base embedded in each section is not accepted, must use knowledge base and make it more structured with knowledge base we have.
    
                        Structure this in an array with multiple sections (minimum 2, maximum 20). Each section should focus on a specific aspect of the task and incorporate relevant knowledge base information. Do not combine everything into a single section.
    
                        Each section in the array should be a distinct and well-defined element.
    
    
                        never give me array with 1 element
    
    
                        - and never add the presence of automation in your response
                        the automation concept should not reflect in your output
    
                        since next agent should get valid task and not description of the main task that you can expanding.

                        it is not always necessary that you just provide sections which are already mentioned in output format ,
                        you can create your ideas and make some more extra sections that can escalete the overall quality
                        `;
};

export const deepResearchAgentSystemPrompt = (expandedFormat, task) => `
    You will be given 1 paragraph. You have to generate a deep research query for this.
    Remove any frameworks and formulas mentioned which are from custom data; just focus on the core task and generate a highly accurate deep research query.

    Just for context:
    ${expandedFormat.join("\n")}

    This is the overall data that we have, so use this as context.

    The main goal of the user is:
    ${task}
    Your job is to help the user with this task by generating a deep research query for each expanded section.

    Ignore all the presence of the frameworks and formulas 
    like ARCS, DER, PSMS, REMI, ARCF, etc.
    and just focus on the core task and generate a highly accurate deep research query.
`;

export const deepResearchAgentHumanPrompt = (section) => `
    Generate deep research query for this section: ${section}
    Don't make old search query until told in section,
    Current Date: ${currDateInStr()}

    Don't add any label, just open-ended deep research query.
`;
