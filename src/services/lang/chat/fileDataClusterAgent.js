import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { GPT4_1 } from "../llmModels.js";
import { openaiLLm } from "../llms.js";

export async function getFileDataClusterAgent(fileCluster,ChatContext,prompt) {
    const llm = openaiLLm(GPT4_1)
    
    const agent = await llm.invoke([
        new SystemMessage(`
            you will be given file data clsuter information
            file data clsuter meanin : there are large amount of documents and cluster is created for that documents for structured analysis
            based on user chat details you are going to create 1 prompt that helps your next agent to find the exact detail that is needed
            - means it will be 2-3 lines that tell next agent what data to get based on clusters.
            this is chat context : ${ChatContext}
            this are the cluster data: ${fileCluster}
            `),
            new HumanMessage(`
                
                ${prompt} so please help me find all the relevent cluster and then create most accurate pin pointed area where next agent should search
                
                `)
    ])

    return agent?.content || "file data"
}