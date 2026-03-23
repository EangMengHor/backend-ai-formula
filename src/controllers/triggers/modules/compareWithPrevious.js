import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { getPreviousTriggerData } from "../../../db/services/trigger/getPreviousTriggerData.js";
import { compareResult } from "../../../config/Schema.js";
import { GPT4_1 } from "../../../services/lang/llmModels.js";
import { openaiLLm } from "../../../services/lang/llms.js";

export async function compareWithPrevious(triggerId, newTriggerData) {
    try {
        const prevData = await getPreviousTriggerData(triggerId)
        // no data,means first trigger
        if (!prevData) {
            return true
        }
        // data found, compare with new data
        else {
            console.log("Comparing with previous trigger data...", prevData);
            const llm = openaiLLm(GPT4_1)
            const llmWithStructuredResponse = llm.withStructuredOutput(compareResult)

            const resp = await llmWithStructuredResponse.invoke([
                new SystemMessage(`i will give you 2 data sets to compare , the first data set is the previous trigger data and the second data set is the new trigger data. `),
                new HumanMessage(`
                        old Data : ${JSON.stringify(prevData)}

                        new Data: ${JSON.stringify(newTriggerData)}
                        ---
                        compare both of this data set if new Data different and changed from old data then return isDifferent:true, otherwise isDifferent:false.                    
                        `)
            ]);

            if (resp.isDifferent) {
                console.log("New trigger data is different from previous data, updating trigger...");
                return true; // Indicating that the new data is different and should be updated
            } else {
                console.log("New trigger data is identical to previous data, no update needed.");
                return false; // Indicating that the new data is identical and no update is needed
            }

        }
    } catch (error) {

        console.error("Error comparing with previous trigger data:", error);
        throw new Error(`Failed to compare with previous trigger data: ${error.message}`);
    }
}