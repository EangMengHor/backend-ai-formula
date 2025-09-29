import { GPT4_1 } from "../../../llmModels";
import { openaiLLm } from "../../../llms";

export async function HELIOSAuditPlanner(ctx, state) {
    try {

        const llm = openaiLLm(GPT4_1);
        const auditPlan = await llm.invoke([
            new SystemMessage(`You are audit Planner, you will be provided intelligence framework,search data and user's prompt, you need to generate plan to audit the response with multi agent framework`),
            new SystemMessage(`here is intelligence frameworks and formulas that you need to use to create response audit prompt : ${ctx.HELIOS_RAGData}`),
            new SystemMessage(`Here is Search Data : ${ctx.HELIOS_SearchData}`),
            new SystemMessage(`Here is Chat Memory of user in managed Limit : ${ctx.processedChatHistory}`),
            new HumanMessage(`here is user's Prompt : ${ctx.prompt}`),
            new HumanMessage(`here is agentic simulation response that needed to be audited ,ranked and scored using frameworks : ${ctx.HELIOS_Exe_agent_Response}`)
        ]);

        console.log("HELIOS Audit Plan:", auditPlan);

        if (auditPlan) {
            console.log("Setting HELIOS_Audit_Plan in context.", auditPlan.content);
        }
    } catch (error) {
        ctx?.socket?.emit("error", { message: "Error in HELIOS Audit Planner: " + error.message });
        return {
            auditPlan: "Error generating audit plan."
        }
    }
}

