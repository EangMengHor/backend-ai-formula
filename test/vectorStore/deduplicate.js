import { Pinecone } from "@pinecone-database/pinecone";
import crypto from "crypto";
import envVariables from "../../src/envConfig.js";

function contentHash(text) {
    return crypto.createHash("sha256").update(text.trim()).digest("hex");
}

async function deduplicateIndex() {
    const pinecone = new Pinecone({ apiKey: envVariables.PINECONE_API_KEY });

    const indexName = "newvector1";
    const namespace = "newlyvv-ai-formula-2";
    const ns = pinecone.index(indexName).namespace(namespace);

    let paginationToken;
    const seen = new Set(); // store content hashes
    let totalDeleted = 0;
    let totalKept = 0;

    do {
        // 1. List IDs (<=100 at a time)
        const resp = await ns.listPaginated({
            limit: 100,
            paginationToken,
        });

        const ids = resp.vectors.map((v) => v.id);
        if (ids.length === 0) break;

        // 2. Fetch metadata for these IDs
        const fetched = await ns.fetch(ids);
        console.log(`Fetched ${Object.keys(fetched.records).length} records`, fetched);
        const toDelete = [];

        for (const [id, record] of Object.entries(fetched.records)) {
            const pageContent = record.metadata?.text;
            if (!pageContent) {
                console.error(`Missing text for ID: ${id}`);
                continue; // skip if no text
            }

            const hash = contentHash(pageContent);
            if (seen.has(hash)) {
                toDelete.push(id); // duplicate
            } else {
                seen.add(hash); // first time seeing this content
                totalKept++;
            }
        }

        // 3. Delete duplicates immediately
        if (toDelete.length > 0) {
            await ns.deleteMany(toDelete);
            totalDeleted += toDelete.length;
            console.log(`🗑️ Deleted ${toDelete.length} duplicates in this batch`);
        }

        paginationToken = resp.pagination?.next;
        console.log(
            `Scanned batch: kept=${totalKept}, deleted=${totalDeleted}, unique=${seen.size}`
        );
    } while (paginationToken);

    console.log(
        `✅ Deduplication complete. Kept ${totalKept}, removed ${totalDeleted}.`
    );
}

(
    async function () {
        while (true) {
            // await new Promise((resolve) => setTimeout(resolve, 3600 * 1000));
            deduplicateIndex().catch((err) => {
                console.error("Error during deduplication:", err);
            });
            console.log("Waiting 1 hour before next deduplication run...");
        }
    }
)()