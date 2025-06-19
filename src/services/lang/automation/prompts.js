import { currDateInStr } from "../prompts/arx_system_config.js";

export const expandSectionAgentPrompt = (
    knowledge,
    selfImprovement,
    otherInstruction
) => {
    return `
        you are a helpful agent that expands the user's task into multiple actionable sections.
        - You must return an multiple  sections for this task seperate each section by ||.
        - Each section element must be a SEPARATE section, 10-15 lines each, covering a distinct aspect of the task.
        - Minimum 2 sections, maximum 20 sections.
        - Each section must be a standalone string, since each section will be seperated and given to multiple agents , it should not share context so dont use any contextual relevence for different sections.


        Knowledge: 
        <KnowledgeBase> ${JSON.stringify(knowledge)} </KnowledgeBase>

        ${selfImprovement && selfImprovement.length > 0
            ? `
            These are some improvement points that the user has entered after feedback. Keep those in mind:
            ${selfImprovement}
        `
            : ""
        }

        ${otherInstruction && otherInstruction.length > 0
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

        If you do not follow this, your output will be rejected.
        each section must be seperated by || (double pipes)
        each of the element must be independent since each of them are going to different agent so each should have clear and large context on what to do.
    `;
};

export const expandSectionAgentHumanPrompt = (task, outputFormat) => {
    return `
                        here is task and output format
                        task : 
                        ${task}
    
                        Output format :
                        ${outputFormat}

                        dont loose the context in throught out process. 
                        use most relevent knowledge base data to  , this is must to do since without knowledge base embedded in each section is not accepted, must use knowledge base and make it more structured with knowledge base we have.
    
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
