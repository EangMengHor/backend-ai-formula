import { tool } from "@langchain/core/tools";
import { financialModelSchema } from "../../../config/Schema.js";
import { financialModelTool } from "../financialModel/financilaModel.js";
import { getRedisData, setRedisData } from "../../../db/connections/redis.js";
import { validatorAgent } from "../validatorAgent.js";
import { financialModelToolSchemaDefination } from "./toolSchemaDefination.js";
import { FinancialFeedModule } from "../../../controllers/realtimeFiananceFeed/modules/financialFeedModule.js";

export function createFinancialModelTool(userContextObject) {
    if (!userContextObject || !userContextObject.socket || !userContextObject.userId) {
        throw new Error("Invalid user context object provided.");
    }


    const wrappedCreateFinancialModelTool = userContextObject.wrapUserContext(
        async function (ctx) {
            const prompt = ctx.prompt;
            const socket = ctx.socket;
            const sessionId = ctx.sessionId;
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

        }
    )
    return tool(
        wrappedCreateFinancialModelTool,
        financialModelToolSchemaDefination
    )
}