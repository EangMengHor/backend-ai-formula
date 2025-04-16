import { Pinecone } from "@pinecone-database/pinecone";
import { PineconeStore } from "@langchain/pinecone";
import { OpenAIEmbeddings } from "@langchain/openai";
import envVariables from "../envConfig.js";
import { textAda002, textLarge3 } from "../constants.js";

export async function queryPinecone(query, limit = 20, VDBConfig = {
  indexName: "newvector1", // Default index name
  namespace: "newlyvv-ai-formula-1", // Default namespace
  embeddingModel: textLarge3, // Default embedding model
},metaData = {}) {
  // Initialize Pinecone client
  const pinecone = new Pinecone(); // No need to call init separately

  // Access the specified index
  const pineconeIndex = pinecone.Index(VDBConfig.indexName);

  // Create an OpenAIEmbeddings instance
  const embeddings = new OpenAIEmbeddings({
    model: VDBConfig.embeddingModel, // Updated model
    openAIApiKey: envVariables.OPENAI_API_KEY,
  });

  // Create a PineconeStore instance
  const vectorStore = await PineconeStore.fromExistingIndex(embeddings, {
    pineconeIndex,
    maxConcurrency: 5, // Optional: controls batch request concurrency
    namespace: VDBConfig.namespace // Optional: specify a namespace if needed
  });

  // Perform similarity search
  const results = await vectorStore.similaritySearch(query, limit,metaData);
  console.log(results.length)
  // Return the documents
  return results;
}

// Example function call
// queryPinecone("Core Objectives for ESG Services", 5)
  // .then((results) => console.log("Query Results:", results, results.length))
  // .catch((error) => console.error("Error querying Pinecone:", error));
