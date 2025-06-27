import { OpenAIEmbeddings } from "@langchain/openai";
import envVariables from "../../../envConfig.js";
import { textAda002 } from "../../../constants.js";

/**
 * Get OpenAI embeddings instance with project configuration
 */
export function getEmbeddingsInstance() {
    return new OpenAIEmbeddings({
        model: textAda002,
        openAIApiKey: envVariables.OPENAI_API_KEY,
    });
}

/**
 * Generate embeddings for text chunks
 */
export async function generateEmbeddings(textChunks) {
    const embeddings = getEmbeddingsInstance();
    const embeddingResults = [];
    
    for (const chunk of textChunks) {
        try {
            const embedding = await embeddings.embedQuery(chunk);
            embeddingResults.push(embedding);
        } catch (error) {
            console.error("Error generating embedding for chunk:", error);
            throw error;
        }
    }
    
    return embeddingResults;
}

/**
 * Split text into chunks for embedding
 */
export function splitIntoChunks(text, maxChunkSize = 8000) {
    const chunks = [];
    const sentences = text.split(/[.!?]+/);
    let currentChunk = "";
    
    for (const sentence of sentences) {
        if ((currentChunk + sentence).length > maxChunkSize && currentChunk.length > 0) {
            chunks.push(currentChunk.trim());
            currentChunk = sentence;
        } else {
            currentChunk += sentence + ".";
        }
    }
    
    if (currentChunk.trim().length > 0) {
        chunks.push(currentChunk.trim());
    }
    
    return chunks.filter(chunk => chunk.length > 100); // Only keep substantial chunks
} 