import { tool } from "@langchain/core/tools";
import { agenticWorkflowName } from "../../../Schema.js";
import { createNewAutomation } from "../../../db/services/agenticAutomation/createNewAutomation.js";

export const createAgenticAutomationTool = (userId, socket) => {
    return tool(
        async function (agentworkflowdata) {
            try {
                socket.emitLoadingStatus(
                    `Creating automation ${agenticWorkflowName?.name || ""}...`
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
        {
            name: "create_new_agentic_simulation", // ✅ valid tool name
            description:
                "Use this tool when user has confirmed all the requirements and data for creating agentic automation. It sets up agentic automation for daily or task-specific use. never directly call this tool .before calling this tool you have to ask proper followup questions to user and properply take feedback and after user verify everything then only call this tool. when you get confirmation from user then call this tool with all the required data",
            schema: agenticWorkflowName,
        }
    );
};
