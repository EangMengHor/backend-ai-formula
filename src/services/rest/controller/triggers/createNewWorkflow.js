import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { createNewTriggerWorkflowSchema } from "../../../../Schema.js";
import { GPT4_1 } from "../../../lang/llmModels.js";
import { openaiLLm } from "../../../lang/llms.js";
import { apiError } from "../../response/apiError.response.js";
import { knowledge } from "../../../../constants.js";
import { wrapWithRetry } from "../../../../libs/utils.js";

// Separate the core workflow logic from HTTP handling
async function generateWorkflowCore(prompt, outputFormat, type = "conditional", existingWorkflow = "") {
    try {
        // Validate prompt
        if (typeof prompt !== "string" || prompt.trim() === "") {
            throw new Error("Prompt is required and must be a non-empty string");
        }
        if (prompt.length > 5000) {
            throw new Error("Prompt must not exceed 5000 characters");
        }

        // Validate outputFormat
        if (typeof outputFormat !== "string" || outputFormat.trim() === "") {
            throw new Error("Output format is required and must be a non-empty string");
        }
        if (outputFormat.length > 5000) {
            throw new Error("Output format must not exceed 5000 characters");
        }

        const llm = openaiLLm(GPT4_1)

        const llmWithStructuredResponse = llm.withStructuredOutput(createNewTriggerWorkflowSchema, {
            strict: true
        });

        const response = await llmWithStructuredResponse.invoke([
            new SystemMessage(`
You are an advanced Workflow Architect AI. Your task is to generate a complete and logically structured ${type} workflow based on the user's prompt.
The workflow you produce must strictly follow these rules:
---
 General Rules
- Each workflow consists of multiple ordered steps, represented as objects following the provided schema.
- Steps must be simple, clear, and outcome-focused, avoiding unnecessary complexity or vague instructions.
- Every step must have a unique, strictly sequential stepId (1, 2, 3, ...), with no duplicates or gaps.
- All inputs (inputData) must only reference the IDs of previously defined steps, never future or current steps.
---
  Workflow Type: ${type}
${type === "conditional"
                    ? `
This is a conditional workflow, meaning:
- The entire workflow executes repeatedly every second to evaluate conditions in real-time.
- Steps should be deterministic, lightweight, and optimized for frequent execution.
- Avoid heavy computations or unnecessary delays.

Your job is to produce:
- A complete list of steps the user is trying to achieve.
- Steps that are too the point, strictly necessary, and avoid overcomplication.
`
                    : "" // TODO: add unconditional workflow support
                }
---
 Available Step Verticals
Each workflow step can include one or more of the following verticals:
# a) isSearch (Internet Retrieval)  
- Set this to true if the step needs fresh, real-time information from the internet.  
- Specify exactly what to search for and what output to extract.  
Example: *Search for 'current Tesla stock price' and return the latest numeric value.*
---
# b) isKnowledge (Private Knowledge Base Retrieval)  
- Set this to true if the step depends on information from the provided knowledge base (vector store).  
- Use the knowledge graph context provided to decide relevant retrieval points and frameworks.  
- Steps should ingest and apply domain-specific formulas, frameworks, or rules from the knowledge base.
---
# c) Calculation / Decision Making  
- These are processing steps that combine, calculate, or logically decide based on data from previous steps.  
- They can accept multiple inputData references and output a derived value or decision.  
- Example: *Take stock price from step 1 and threshold from step 2 → if price < threshold, return "BUY".*
---
 Step Goal Requirements
- The stepGoal must be specific, measurable, and outcome-oriented, clearly describing the purpose of this step.
- It should:
  1. Directly support the overall workflow goal.
  2. Include necessary formulas or decision-making logic.
  3. Avoid generic statements (e.g., "analyze data") and instead specify what is analyzed and expected.
---
 Output Format
- Return an array of workflowElement objects, following this schema:
{
  isSearch: boolean,       // Internet retrieval flag
  isKnowledge: boolean,    // Knowledge base retrieval flag
  stepGoal: string,        // Clear, specific goal for this step
  stepId: number,          // Sequential unique ID
  isBooleanOutput: boolean, // If this step needs to return a boolean value (true/false)
  returnIfFalse: boolean,  // if you want to make the step such way that if the step returns false then workflow will be ended
  returnIfTrue: boolean,   // if you want to make the step such way that if the step returns true then workflow will be ended
  inputData: number[]      // IDs of required previous steps
}
- Ensure every element adheres to the logical flow rules defined above.
- if you want to create decision tree like workflow you can use isBooleanOutput:true and returnIfFalse:boolean or returnIfTrue:boolean , make sure not to over complicate the workflow since most of the workflow dont need this , based on your intelligence use this.
---
Critical Instructions for the LLM:
- Think carefully before producing each step.
- Plan the full sequence first, then output the steps in order.
- Never reference undefined or future step IDs.
- Do not skip IDs or repeat them.
- Only mark isSearch or isKnowledge true if absolutely necessary.
- Always generate the most accurate, logically sound, and execution-ready workflow possible.
`),
            new SystemMessage(`${existingWorkflow !== "" ? `this is the workflow that you generated and user has something more to modify this , so take this workflow and user's prompt and help user to refine this workflow that you generated : ${existingWorkflow}` : "-"}`),
            new SystemMessage(`here is vector store ARX knowledge(this will be used to decide the processing steps or isKnowledge field.) : ${knowledge}`),
            new SystemMessage(`${type == "conditional" ? "this is conditional workflow that means that what ever the workflow is, last step must be expecting true or false, dont include the steps for sending notification because that is statis behaviour just make sure that last workflow step is checking for true or false value based on sequence of steps. you workflow must complete at the returning true or false based on condition(s) after that static code check that and send the notificaiton automatically so dont make it as a last step. last step must be something like 'return True to send notification to user if ... otherwise retrun False when .... " : ""}`),
            new SystemMessage(`
            generating efficient workflow : 

            1. check for the conditions first and use isBooleaOutput to end workflow if conditions are not met before trying to collect the data from internet or knowledge base. (this helps to avoid unnecessary data collection and speeds up the workflow)
            2. redundant condition check, if you have already checked the conditions and already created flow which automtically terminated when workflow using isBooleanValue and returnIfFalse or returnIfTrue flags, then you can simply say "all conditions are met , return true to send notification to user". to satisfy the rule of last step must be boolean and also make the workflow efficient.
            `),
            new SystemMessage(`the last step must be boolean (isBooleanValue:true) and must be either returnIfFalse or returnIfTrue flag set to true(not both, must be 1 of them, either returnIfFalse or returnIfTrue), this will help to end the workflow and send notification to user if conditions are met. this is critical so dont avoid this`),
            new HumanMessage(`Prompt:  ${prompt} Output format: ${outputFormat}, make the workflow as efficient as possible and dont over complicate it.`),
        ]);

        if (!response.workflow || !Array.isArray(response.workflow)) {
            throw new Error("Failed to generate a valid workflow response");
        }

        // sanitize the response
        const processingSteps = [];

        const isValid = response.workflow.every((step) => {
            // Validate inputData: all IDs must come from previously processed steps
            const isValidInputData = step.inputData.every((id) => processingSteps.includes(id));

            if (!isValidInputData) {
                return false;
            }

            // Validate stepId: must be positive and unique
            if (step.stepId <= 0 || processingSteps.includes(step.stepId)) {
                return false;
            }

            // Mark this step as processed
            processingSteps.push(step.stepId);
            return true;
        });

        if (!isValid) {
            throw new Error("Generated workflow contains invalid steps");
        }

        return response.workflow;
    } catch (error) {
        console.error("Error generating workflow:", error);
        throw new Error("Failed to generate workflow");
    }
}

async function createNewWorkflow(req, res) {
    try {
        const { prompt, outputFormat, type = "conditional", existingWorkflow = "" } = req.body;

        // Create retry wrapper for the core workflow generation logic
        const generateWorkflowWithRetry = wrapWithRetry(generateWorkflowCore, 3, 1000);
        // Execute with retry
        const workflow = await generateWorkflowWithRetry(prompt, outputFormat, type, existingWorkflow);
        return res.status(200).json({
            success: true,
            message: "Workflow created successfully",
            workflow: workflow,
        });
    } catch (error) {
        console.error("Error creating new workflow:", error);
        // Handle validation errors (400 status)
        if (error.message.includes("required") || error.message.includes("exceed")) {
            return res.status(400).json(
                new apiError(400, error.message)
            );
        }

        // Handle other errors (500 status)
        return res.status(500).json(
            new apiError(500, "Internal Server Error", error.message)
        );
    }
}

export const createNewWorkflowWithRetry = createNewWorkflow;