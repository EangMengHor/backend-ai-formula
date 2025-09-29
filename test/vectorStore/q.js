import { queryPinecone } from "../../src/services/pineconeStore.js";

(
    async function () {
        try {
            const result = await queryPinecone("Quantum Optimization Methods", 50, null, {
                rerank: true,
                rerankThreshold: 70
            })
            console.log(result)
            await new Promise((resolve) => setTimeout(resolve, 200000));
        } catch (error) {
            console.error('Error during async operation:', error);
        }
    }
)()