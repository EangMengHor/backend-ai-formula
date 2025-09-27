import { queryPinecone } from "../../src/services/pineconeStore.js";

(
    async function () {
        try {
            const result = await queryPinecone("Quantum Optimization Methods", 300, null, {
                rerank: true,
                rerankThreshold: 80
            })
            console.log(result)
        await new Promise((resolve) => setTimeout(resolve, 200000));
        } catch (error) {
            console.error('Error during async operation:', error);
        }
    }
)()