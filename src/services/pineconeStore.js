import { Pinecone } from "@pinecone-database/pinecone";
import { PineconeStore } from "@langchain/pinecone";
import { OpenAIEmbeddings } from "@langchain/openai";
import envVariables from "../envConfig.js";
import { textLarge3 } from "../constants.js";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import pLimit from 'p-limit';
import Bottleneck from "bottleneck";

const pinecone = new Pinecone({
    apiKey: envVariables.PINECONE_API_KEY
});

const rerankNeck = new Bottleneck({
    minTime: 1100, // at most 1 request per second
    maxConcurrent: 1
})

export async function queryPinecone(
    query,
    limit = 20,
    VDBConfig = {
        indexName: "newvector1",
        namespace: "newlyvv-ai-formula-2",
        embeddingModel: textLarge3,
    },
    metaData = {
        rerank: false,
        rerankThreshold: 70,
    },
    filter = null
) {
    if (!VDBConfig) {
        VDBConfig = {
            indexName: "newvector1",
            namespace: "newlyvv-ai-formula-2",
            embeddingModel: textLarge3,
        };
    }

    // Access the specified index
    const pineconeIndex = pinecone.Index(VDBConfig.indexName);

    // Embeddings
    let embeddings;
    if (!VDBConfig?.dimension) {
        embeddings = new OpenAIEmbeddings({
            model: VDBConfig.embeddingModel,
            openAIApiKey: envVariables.OPENAI_API_KEY,
        });
    }
    else {
        embeddings = new OpenAIEmbeddings({
            model: VDBConfig.embeddingModel,
            openAIApiKey: envVariables.OPENAI_API_KEY,
            dimensions: VDBConfig.dimension
        });
    }

    // LangChain vector store
    const vectorStore = await PineconeStore.fromExistingIndex(embeddings, {
        pineconeIndex,
        maxConcurrency: 5,
        namespace: VDBConfig.namespace,
    });

    // 1) Get a bigger candidate pool (up to 300 max)
    const initialResults = (filter && typeof filter === "object" && Object.keys(filter).length > 0) ? await vectorStore.similaritySearch(
        query,
        limit,
        filter
    ) : await vectorStore.similaritySearch(
        query,
        limit
    )
    console.log(`Initial similarity search results: ${initialResults.length}`, initialResults);

    if (!Array.isArray(initialResults) || initialResults.length === 0) {
        return [];
    }

    // If rerank disabled → return plain similarity search results
    if (!metaData.rerank) {
        return initialResults.slice(0, limit);
    }

    // 2) Split candidates into chunks of 100 (model limit)
    const chunkSize = 100;
    const chunks = [];
    for (let i = 0; i < initialResults.length; i += chunkSize) {
        chunks.push(initialResults.slice(i, i + chunkSize));
    }

    // 3) Rerank each chunk
    let rerankedAll = [];
    for (const chunk of chunks) {
        const docsForRerank = chunk.map((d, idx) => ({
            id: d.id || `doc-${idx}`,
            text: d.pageContent,
        }));

        const rerankRes = await rerankNeck.schedule(() => pinecone.inference.rerank(
            "bge-reranker-v2-m3",
            query,
            docsForRerank,
            { topN: chunk.length, parameters: {} }
        ));

        const rerankedChunk = rerankRes.data.map((item) => {
            const originalDoc = chunk[item.index];
            const scorePercent = Math.round(item.score * 100);

            originalDoc.metadata = {
                ...originalDoc.metadata,
                rerankScore: scorePercent,
            };

            return { doc: originalDoc, score: scorePercent };
        });

        rerankedAll.push(...rerankedChunk);
    }

    // 4) Merge all chunks, sort globally by score
    rerankedAll.sort((a, b) => b.score - a.score);

    // 5) Apply threshold + limit, unwrap back to LangChain Documents
    console.log(rerankedAll
        .filter((entry) => entry.score >= (metaData.rerankThreshold ?? 70))
        .slice(0, limit)
        .map((entry) => entry.doc))
    return rerankedAll
        .filter((entry) => entry.score >= (metaData.rerankThreshold ?? 70))
        .slice(0, limit)
        .map((entry) => entry.doc);
}



export async function addDocuments({
    documents,
    embedder,
    indexName,
    chunkSize = 1000,
    chunkOverlap = 200,
    namespace = null,
    batchSize = 100,
    embedConcurrency = 5,        // tune ↓ to stay within embedding TPM/RPM
    upsertConcurrency = 3        // tune ↓ to match Pinecone write QPS
}) {
    try {
        const textSplitter = new RecursiveCharacterTextSplitter({ chunkSize, chunkOverlap });
        const index = pinecone.Index(indexName);
        const embedLimit = pLimit(embedConcurrency);
        const upsertLimit = pLimit(upsertConcurrency);

        let buffer = [];

        const flush = async () => {
            if (!buffer.length) return;
            const payload = buffer;
            buffer = [];

            await upsertLimit(async () => {
                if (namespace) {
                    await index.namespace(namespace).upsert(payload);
                } else {
                    await index.upsert(payload);
                }
            });
        };

        // ────────────────────────────────────────────────────────────────
        // 1️⃣ Embed and stream–upsert in parallel
        // ────────────────────────────────────────────────────────────────
        await Promise.all(
            documents.map((doc, docIndex) =>
                embedLimit(async () => {
                    try {
                        const chunks = await textSplitter.splitText(doc.value || doc.pageContent);
                        const embeddings = await embedder.embedDocuments(chunks); // typically batched inside
                        console.log(`Document ${docIndex} split into ${chunks.length} chunks.`);
                        for (let i = 0; i < chunks.length; i++) {
                            buffer.push({
                                id: `d${docIndex}_c${i}`,      // shorter, cheaper id
                                values: embeddings[i],
                                metadata: {
                                    ...doc.metadata,
                                    text: chunks[i],
                                    chunkIndex: i,
                                    totalChunks: chunks.length,
                                    docIndex
                                }
                            });

                            if (buffer.length >= batchSize) await flush();
                        }
                    } catch (error) {

                        console.error(`Error processing document at index ${docIndex}:`, error);

                    }
                })
            )
        );

        // ────────────────────────────────────────────────────────────────
        // 2️⃣ Flush whatever is left
        // ────────────────────────────────────────────────────────────────
        await flush();
    } catch (error) {
        console.error("Error adding documents to Pinecone:", error);

    }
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
