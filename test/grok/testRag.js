import { GPT4_1 } from "../../src/services/lang/llmModels.js"
import { openaiLLm } from "../../src/services/lang/llms.js"
import { queryPinecone } from "../../src/services/pineconeStore.js"

(
    async function () {
        try {

            const data = await queryPinecone("helios", 30, null, {
                rerank: true,
                rerankThreshold: 70
            })
            console.log(data)
            const doc = data.map(d => d.pageContent).join("\n\n---\n\n")

            const llm = openaiLLm(GPT4_1)

            const res = await llm.invoke([
                {
                    role: "system",
                    content: "generate high quality and robust answer using the provided context"
                },
                {
                    role: "system",
                    content: "here is context you can use:\n\n" + doc
                },
                {
                    role: "user",
                    content: "how helios works? give me a detailed answer"
                }
            ])
            console.log(res.content)
            await new Promise((resolve) => setTimeout(resolve, 1000 * 60 * 55)); // wait 55 minutes
        } catch (error) {

        }
    }
)()