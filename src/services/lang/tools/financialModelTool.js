import { tool } from "@langchain/core/tools";
import { financialModelSchema } from "../../../Schema.js";
import { financialModelTool } from "../financialModel/financilaModel.js";
import { getRedisData, setRedisData } from "../../../db/redis.js";
import { validatorAgent } from "../validatorAgent.js";

export function createFinancialModelTool(socket, prompt, sessionId) {
    return tool(
        async function () {
            socket.emitLoadingStatus("Using ARX Financial Model");

            // cached data
            const cachedFinancialData = await getRedisData(`financeModel-${sessionId}`)

            if (cachedFinancialData) {
                socket.emitLoadingStatus("Checking the financial data");
                const validator = await validatorAgent({
                    userQuery: prompt + `<promptEnd> you have given the knowledge of financial data user is working on if you think this financial data can resolve user's query then return true else return false`,
                    knowledgeGraph: cachedFinancialData,
                    chatContext: ``
                })

                if (validator) {
                    return cachedFinancialData;
                }
            }

            try {
                const data = await financialModelTool(prompt);
                socket.emitLoadingStatus("Completed ARX Financial Model Processing");
                await setRedisData({
                    key: `financeModel-${sessionId}`,
                    value: data,
                    expiry: 24 * 60 * 60 // 24 hours in seconds
                }); // Cache for 24 hours
                return data;
            } catch (error) {
                console.error("Error in createFinancialModelTool:", error);
                return {
                    error: "An error occurred while creating the financial model."
                }
            }

        },
        {
            name: "create_financial_model",
            description: `
               PURPOSE  • Generate a metrics-driven financial model with the
              latest quotes, fundamentals, ratios, scenarios,
              and commentary.

    CALL IF  • Prompt asks to “create”, “build”, “update”, “run”
              a financial/valuation model.
              • Any request for real-time or post-2022 stock,
                index, forex, or crypto data (prices, dividends,
                earnings, DCF, EV/EBITDA, etc.).

    GUARANTEE • Returns fresher and richer market data than any
               web search. Always prefer this over internet
               look-ups for financial numbers.

    DO NOT   • Chain with Quick_Search or Deep_Research in the
              same turn—the model already provides citations and
              insight.
            - dont call this tool for quick data looks ups which can be archived by quick research (ex. "what is the current price of apple stock?"). 
            only call this tool when we create complex finanicla structure with large amount of historical and multiple data.

            - if user query is financially related and not that much complex then divert the tool call to quick or deep research for faster experience
            `,
            schema: financialModelSchema
        }
    )
}