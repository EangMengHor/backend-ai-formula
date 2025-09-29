import { Pinecone } from "@pinecone-database/pinecone";
import { PineconeStore } from "@langchain/pinecone";
import { OpenAIEmbeddings } from "@langchain/openai";
import envVariables from "../envConfig.js";
import { textAda002, textLarge3 } from "../constants.js";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import pLimit from 'p-limit';

const pinecone = new Pinecone({
    apiKey: envVariables.PINECONE_API_KEY
});

export async function queryPinecone(
    query,
    limit = 20,
    VDBConfig = {
        indexName: "newvector1",
        namespace: "newlyvv-ai-formula-2",
        embeddingModel: textLarge3,
    },
    metaData = {
        rerank: false,          // ✅ default disabled
        rerankThreshold: 70,    // ✅ default threshold %
    }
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
    const embeddings = new OpenAIEmbeddings({
        model: VDBConfig.embeddingModel,
        openAIApiKey: envVariables.OPENAI_API_KEY,
    });

    // LangChain vector store
    const vectorStore = await PineconeStore.fromExistingIndex(embeddings, {
        pineconeIndex,
        maxConcurrency: 5,
        namespace: VDBConfig.namespace,
    });

    // 1) Get a bigger candidate pool (up to 300 max)
    const initialResults = await vectorStore.similaritySearch(query, limit);
    console.log(`Initial similarity search results: ${initialResults.length}`);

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

        const rerankRes = await pinecone.inference.rerank(
            "bge-reranker-v2-m3",
            query,
            docsForRerank,
            { topN: chunk.length }
        );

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
    batchSize = 200,
    embedConcurrency = 5,        // tune ↓ to stay within embedding TPM/RPM
    upsertConcurrency = 3        // tune ↓ to match Pinecone write QPS
}) {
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
                const chunks = await textSplitter.splitText(doc.value);
                const embeddings = await embedder.embedDocuments(chunks); // typically batched inside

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
            })
        )
    );

    // ────────────────────────────────────────────────────────────────
    // 2️⃣ Flush whatever is left
    // ────────────────────────────────────────────────────────────────
    await flush();
}
