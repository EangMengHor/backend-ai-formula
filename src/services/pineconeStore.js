import { Pinecone } from "@pinecone-database/pinecone";
import { PineconeStore } from "@langchain/pinecone";
import { OpenAIEmbeddings } from "@langchain/openai";
import envVariables from "../envConfig.js";
import { textAda002, textLarge3 } from "../constants.js";

export async function queryPinecone(
    query,
    limit = 20,
    VDBConfig = {
        indexName: "newvector1", // Default index name
        namespace: "newlyvv-ai-formula-1", // Default namespace
        embeddingModel: textLarge3, // Default embedding model
    },
    metaData = {}
) {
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
        namespace: VDBConfig.namespace, // Optional: specify a namespace if needed
    });

    // Perform similarity search
    const results = await vectorStore.similaritySearch(query, limit, metaData);
    // Return the documents
    return results;
}


/**
 * Delete every vector in `namespace` inside `indexName`.
 * If the namespace does not exist, exit without throwing.
 */
export async function deletePineconeDocument(
    namespace,
    indexName = "ai-formula-session-001",
) {
    try {
        // Reads PINECONE_API_KEY and PINECONE_ENVIRONMENT from env vars
        const pinecone = new Pinecone();

        // Correct call for SDK v2+: lower-case “index”
        const index = pinecone.index(indexName);

        /*---------- 1. Does the namespace exist? ----------*/
        const stats = await index.describeIndexStats();          // returns vector-count per namespace :contentReference[oaicite:0]{index=0}
        const namespaces = Object.keys(stats.namespaces || {});
        console.log(
            `Found ${namespaces.length} namespaces in index “${indexName}”: ${namespaces.join(", ")}`,
        );
        if (!namespaces.includes(namespace)) {
            console.log(
                `Nothing to delete – namespace “${namespace}” not found in index “${indexName}”.`,
            );
            return; // silently succeed for empty tests
        }

        /*---------- 2. Delete the data ----------*/
        // Option A – keep the empty namespace object but wipe its vectors
        await index.namespace(namespace).deleteAll();

        // Option B – drop the namespace itself (also vanishes from stats)
        // await index.deleteNamespace(namespace);              // :contentReference[oaicite:1]{index=1}

        console.log(
            `✅ Deleted all vectors in namespace “${namespace}” from index “${indexName}”.`,
        );
    } catch (err) {
        // Preserve original message if any
        throw new Error(err?.message || "Failed to delete Pinecone documents");
    }
}
