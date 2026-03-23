import { tool } from "@langchain/core/tools";
import { agenticWorkflowName } from "../../../config/Schema.js";
import { createNewAutomation } from "../../../db/services/agenticAutomation/createNewAutomation.js";
import { createAutomationToolSchemaDefination } from "./toolSchemaDefination.js";

export const createAgenticAutomationTool = (userContextObject) => {
    if (!userContextObject || !userContextObject.socket || !userContextObject.userId) {
        throw new Error("Invalid user context object provided.");
    }

    const wrappedCreateAgenticAutomationTool = userContextObject.wrapUserContext(
        async function (ctx, agentworkflowdata) {
            const socket = ctx.socket;
            const userId = ctx.userId;
            try {
                socket.emitLoadingStatus(
                    `Creating automation ${agenticWorkflowName?.name || ""}`
                );
                console.log(
                    "Creating agentic automation with data:",
                    agentworkflowdata
                );
                const now = new Date();
                let nextRun = new Date(agentworkflowdata.executionTime);

                if (nextRun <= now) {
                    nextRun.setDate(new Date().getDate() + 1);
                }

                console.log("data", agentworkflowdata);
                const saveWorkflow = await createNewAutomation(
                    agentworkflowdata.name,
                    agentworkflowdata.task,
                    nextRun.toISOString(),
                    agentworkflowdata.outputFormatAndSections,
                    agentworkflowdata.otherInstructions,
                    "",
                    "",
                    userId || null // Ensure userId is included if provided
                );
                console.log("saveWorkflow", saveWorkflow);
                return {
                    isCreated: true,
                    message: "Agentic automation created successfully",
                    data: saveWorkflow,
                    messageToUser: "✅ Agentic Automation Created Successfully! ",
                };
            } catch (error) {
                return {
                    isCreated: false,
                    error:
                        "Error while creating agentic automation: " +
                        error.message.slice(0, 100),
                };
            }
        },
    )


    return tool(
        wrappedCreateAgenticAutomationTool,
        createAutomationToolSchemaDefination
    );
};
