import axios from "axios";
import https from "https";
import http from "http";
import FormData from "form-data";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { OpenAIEmbeddings } from "@langchain/openai";
import envVariables from "../../config/envConfig.js";
import { addDocuments } from "../../services/pineconeStore.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const API_ENDPOINT = "https://backend.jamesscott.tech/webhook/vectorize-irs-file";
const CHECKPOINT_FILE = path.join(__dirname, ".vectorization_checkpoint.json");
const TEXT_LARGE_3 = "text-embedding-3-large";
const PINECONE_INDEX = "irs-instruction-tax-filling";
const EMBEDDING_DIMENSION = 1024;
const NAMESPACE = "irs-instructions-2025";


const formsList = [
    { name: "Form 1040", form_url: "https://www.irs.gov/pub/irs-pdf/f1040.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i1040gi.pdf" },
    { name: "Form 1040-SR", form_url: "https://www.irs.gov/pub/irs-pdf/f1040s.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i1040gi.pdf" },
    { name: "Schedule 1", form_url: "https://www.irs.gov/pub/irs-pdf/f1040s1.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i1040gi.pdf" },
    { name: "Schedule 2", form_url: "https://www.irs.gov/pub/irs-pdf/f1040s2.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i1040gi.pdf" },
    { name: "Schedule 3", form_url: "https://www.irs.gov/pub/irs-pdf/f1040s3.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i1040gi.pdf" },
    { name: "Schedule A", form_url: "https://www.irs.gov/pub/irs-pdf/f1040sa.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i1040sca.pdf" },
    { name: "Schedule B", form_url: "https://www.irs.gov/pub/irs-pdf/f1040sb.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i1040sb.pdf" },
    { name: "Schedule C", form_url: "https://www.irs.gov/pub/irs-pdf/f1040sc.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i1040sc.pdf" },
    { name: "Schedule D", form_url: "https://www.irs.gov/pub/irs-pdf/f1040sd.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i1040sd.pdf" },
    { name: "Form 8949", form_url: "https://www.irs.gov/pub/irs-pdf/f8949.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i8949.pdf" },
    { name: "Schedule E", form_url: "https://www.irs.gov/pub/irs-pdf/f1040se.pdf", instructions_url: "https://www.irs.gov/pub/irs-dft/i1040se--dft.pdf" },
    { name: "Schedule F", form_url: "https://www.irs.gov/pub/irs-pdf/f1040sf.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i1040sf.pdf" },
    { name: "Schedule SE", form_url: "https://www.irs.gov/pub/irs-pdf/f1040sse.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i1040sse.pdf" },
    { name: "Form 8995", form_url: "https://www.irs.gov/pub/irs-pdf/f8995.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i8995.pdf" },
    { name: "Form 8995-A", form_url: "https://www.irs.gov/pub/irs-pdf/f8995a.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i8995a.pdf" },
    { name: "Form 8863", form_url: "https://www.irs.gov/pub/irs-pdf/f8863.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i8863.pdf" },
    { name: "Form 8862", form_url: "https://www.irs.gov/pub/irs-pdf/f8862.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i8862.pdf" },
    { name: "Form 8962", form_url: "https://www.irs.gov/pub/irs-pdf/f8962.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i8962.pdf" },
    { name: "Form 8960", form_url: "https://www.irs.gov/pub/irs-pdf/f8960.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i8960.pdf" },
    { name: "Form 8889", form_url: "https://www.irs.gov/pub/irs-pdf/f8889.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i8889.pdf" },
    { name: "Form 5329", form_url: "https://www.irs.gov/pub/irs-pdf/f5329.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i5329.pdf" },
    { name: "Form 4562", form_url: "https://www.irs.gov/pub/irs-pdf/f4562.pdf", instructions_url: "https://www.irs.gov/pub/irs-dft/i4562--dft.pdf" },
    { name: "Form 4797", form_url: "https://www.irs.gov/pub/irs-pdf/f4797.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i4797.pdf" },
    { name: "Form 8829", form_url: "https://www.irs.gov/pub/irs-pdf/f8829.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i8829.pdf" },
    { name: "Form 461", form_url: "https://www.irs.gov/pub/irs-pdf/f461.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i461.pdf" },
    { name: "Form W-2 Input", form_url: "https://www.irs.gov/pub/irs-pdf/fw2.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/iw2w3.pdf" },
    { name: "Form 1099 Series", form_url: "https://www.irs.gov/pub/irs-pdf/i1099gi.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i1099gi.pdf" },
    { name: "Form 1040-ES", form_url: "https://www.irs.gov/pub/irs-pdf/f1040es.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/f1040es.pdf" },
    { name: "Form 4868", form_url: "https://www.irs.gov/pub/irs-pdf/f4868.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/f4868.pdf" },
    { name: "Form 1040-X", form_url: "https://www.irs.gov/pub/irs-pdf/f1040x.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i1040x.pdf" },
    { name: "Form 1310", form_url: "https://www.irs.gov/pub/irs-pdf/f1310.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i1310.pdf" },
    { name: "Schedule H", form_url: "https://www.irs.gov/pub/irs-pdf/f1040sh.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i1040sh.pdf" },
    { name: "Form 2555", form_url: "https://www.irs.gov/pub/irs-pdf/f2555.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i2555.pdf" },
    { name: "Form 8938", form_url: "https://www.irs.gov/pub/irs-pdf/f8938.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i8938.pdf" },
    { name: "Form 1116", form_url: "https://www.irs.gov/pub/irs-pdf/f1116.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i1116.pdf" },
    { name: "Form 4835", form_url: "https://www.irs.gov/pub/irs-pdf/f4835.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i4835.pdf" },
    { name: "Form 6252", form_url: "https://www.irs.gov/pub/irs-pdf/f6252.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i6252.pdf" },
    { name: "Form 8606", form_url: "https://www.irs.gov/pub/irs-pdf/f8606.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i8606.pdf" },
    { name: "Form 8283", form_url: "https://www.irs.gov/pub/irs-pdf/f8283.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i8283.pdf" },
    { name: "Form 8379", form_url: "https://www.irs.gov/pub/irs-pdf/f8379.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i8379.pdf" },
    { name: "Form 8853", form_url: "https://www.irs.gov/pub/irs-pdf/f8853.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i8853.pdf" },
    { name: "Form 8880", form_url: "https://www.irs.gov/pub/irs-pdf/f8880.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i8880.pdf" },
    { name: "Form 8885", form_url: "https://www.irs.gov/pub/irs-pdf/f8885.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i8885.pdf" },
    { name: "Form 9465", form_url: "https://www.irs.gov/pub/irs-pdf/f9465.pdf", instructions_url: "https://www.irs.gov/pub/irs-pdf/i9465.pdf" },
];

/**
 * Download PDF from URL and return buffer
 */
function downloadPDF(url) {
    return new Promise((resolve, reject) => {
        const protocol = url.startsWith("https") ? https : http;
        protocol
            .get(url, (response) => {
                if (response.statusCode !== 200) {
                    reject(new Error(`Failed to download. Status: ${response.statusCode}`));
                    return;
                }
                const chunks = [];
                response.on("data", (chunk) => chunks.push(chunk));
                response.on("end", () => resolve(Buffer.concat(chunks)));
                response.on("error", reject);
            })
            .on("error", reject);
    });
}

/**
 * Send PDF to API and get parsed content
 */
async function getParsedContentFromAPI(pdfBuffer, form) {
    try {
        const formData = new FormData();
        formData.append("data0", pdfBuffer, `${form.name.replace(/\s+/g, "-")}.pdf`);
        formData.append("formName", form.name);
        console.log(`  ├─ Sending to API...`);

        const response = await axios.post(API_ENDPOINT, formData, {
            headers: {
                ...formData.getHeaders(),
            },
        });

        const parsedText = response.data?.[0]?.text || "";
        console.log(`  ├─ Parsed: ${parsedText.length} characters`);

        return parsedText;
    } catch (error) {
        console.error(`  ├─ API Error:`, error.response?.data || error.message);
        throw error;
    }
}

/**
 * RAG-optimized text preprocessing
 * Cleans and optimizes raw text for vectorization
 */
function preprocessTextForRAG(rawText) {
    if (!rawText || typeof rawText !== "string") {
        return "";
    }

    let cleanedText = rawText;

    // 1. Remove markdown images: ![alt](url) or ![alt][ref]
    cleanedText = cleanedText.replace(/!\[([^\]]*)\]\([^\)]+\)/g, "");
    cleanedText = cleanedText.replace(/!\[([^\]]*)\]\[[^\]]+\]/g, "");

    // 2. Remove HTML images and tags
    cleanedText = cleanedText.replace(/<img[^>]*>/gi, "");
    cleanedText = cleanedText.replace(/<[^>]+>/g, " ");

    // 3. Remove URLs (keep the domain for context if needed)
    cleanedText = cleanedText.replace(/https?:\/\/[^\s]+/g, "");

    // 4. Remove base64 encoded images/data
    cleanedText = cleanedText.replace(/data:image\/[^;]+;base64,[^\s"')]+/g, "");

    // 5. Clean up markdown formatting while preserving structure
    // Remove bold/italic markers but keep the text
    cleanedText = cleanedText.replace(/(\*\*|__)(.*?)\1/g, "$2");
    cleanedText = cleanedText.replace(/(\*|_)(.*?)\1/g, "$2");

    // 6. Remove markdown code blocks but keep the content
    cleanedText = cleanedText.replace(/```[\s\S]*?```/g, (match) => {
        return match.replace(/```\w*\n?/g, "").replace(/```/g, "");
    });
    cleanedText = cleanedText.replace(/`([^`]+)`/g, "$1");

    // 7. Clean up markdown headers but keep the text
    cleanedText = cleanedText.replace(/^#{1,6}\s+/gm, "");

    // 8. Remove horizontal rules
    cleanedText = cleanedText.replace(/^(-{3,}|={3,}|\*{3,})$/gm, "");

    // 9. Clean up lists - keep content but normalize formatting
    cleanedText = cleanedText.replace(/^[\s]*[-*+]\s+/gm, "• ");
    cleanedText = cleanedText.replace(/^[\s]*\d+\.\s+/gm, "");

    // 10. Remove excessive whitespace and normalize spacing
    cleanedText = cleanedText.replace(/\t/g, " ");
    cleanedText = cleanedText.replace(/[ ]{2,}/g, " ");
    cleanedText = cleanedText.replace(/\n{3,}/g, "\n\n");
    cleanedText = cleanedText.replace(/^\s+|\s+$/gm, ""); // Trim lines

    // 11. Remove special characters that don't add semantic value
    cleanedText = cleanedText.replace(/[│┤┐└┴┬├─┼║╔╗╚╝╠═╬]/g, "");
    cleanedText = cleanedText.replace(/[▪▫■□●○◆◇]/g, "•");

    // 12. Normalize quotes
    cleanedText = cleanedText.replace(/[""]/g, '"');
    cleanedText = cleanedText.replace(/['']/g, "'");

    // 13. Remove non-printable characters
    cleanedText = cleanedText.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "");

    // 14. Final cleanup - remove empty lines and trim
    cleanedText = cleanedText.split("\n")
        .filter(line => line.trim().length > 0)
        .join("\n")
        .trim();

    return cleanedText;
}

/**
 * Load checkpoint data
 */
function loadCheckpoint() {
    try {
        if (fs.existsSync(CHECKPOINT_FILE)) {
            const data = fs.readFileSync(CHECKPOINT_FILE, "utf8");
            return JSON.parse(data);
        }
    } catch (error) {
        console.error("Warning: Failed to load checkpoint file:", error.message);
    }
    return { completed: [], failed: [], lastIndex: -1 };
}

/**
 * Save checkpoint data
 */
function saveCheckpoint(checkpoint) {
    try {
        fs.writeFileSync(CHECKPOINT_FILE, JSON.stringify(checkpoint, null, 2), "utf8");
    } catch (error) {
        console.error("Warning: Failed to save checkpoint:", error.message);
    }
}

/**
 * Vectorize a single document immediately
 */
async function vectorizeDocument(document, embedder) {
    try {
        console.log(`  ├─ Vectorizing "${document.metadata.name}"...`);

        await addDocuments({
            documents: [document],
            embedder,
            indexName: PINECONE_INDEX,
            chunkSize: 1000,
            chunkOverlap: 200,
            namespace: NAMESPACE,
            batchSize: 200,
            embedConcurrency: 5,
            upsertConcurrency: 3,
        });

        console.log(`  ├─ ✓ Vectorization complete!`);
        return true;
    } catch (error) {
        console.error(`  ├─ ✗ Vectorization failed:`, error.message);
        throw error;
    }
}

/**
 * Main execution function
 */
(async function downloadAndVectorizeForm() {
    try {
        // Load checkpoint
        const checkpoint = loadCheckpoint();
        console.log(`[Checkpoint] Loaded: ${checkpoint.completed.length} completed, ${checkpoint.failed.length} failed`);
        console.log(`[Checkpoint] Starting from index: ${checkpoint.lastIndex + 1}\n`);

        const results = {
            success: [...checkpoint.completed],
            failed: [...checkpoint.failed],
            skipped: [],
        };

        // Initialize embedder once
        const embedder = new OpenAIEmbeddings({
            model: TEXT_LARGE_3,
            openAIApiKey: envVariables.OPENAI_API_KEY,
            dimensions: EMBEDDING_DIMENSION,
        });

        console.log(`[Start] Processing ${formsList.length} forms (starting from index ${checkpoint.lastIndex + 1})...\n`);

        // Download PDF and get parsed content from API
        for (let i = checkpoint.lastIndex + 1; i < formsList.length; i++) {
            const form = formsList[i];

            // Skip if already completed
            if (checkpoint.completed.includes(form.name)) {
                console.log(`[Skip] ${form.name} - Already completed`);
                continue;
            }

            try {
                // Skip non-PDF URLs
                if (!form.instructions_url.endsWith(".pdf")) {
                    console.log(`[Skip] ${form.name} - Not a direct PDF URL`);
                    results.skipped.push(form.name);
                    checkpoint.lastIndex = i;
                    saveCheckpoint(checkpoint);
                    continue;
                }

                console.log(`[Download] ${form.name} (${i + 1}/${formsList.length})`);
                console.log(`  URL: ${form.instructions_url}`);

                // Download PDF
                const pdfBuffer = await downloadPDF(form.instructions_url);
                console.log(`  ├─ Downloaded: ${(pdfBuffer.length / 1024).toFixed(2)} KB`);

                // Get parsed content from API
                const parsedText = await getParsedContentFromAPI(pdfBuffer, form);

                // // Preprocess text for RAG optimization
                // console.log(`  ├─ Preprocessing text for RAG...`);
                // const cleanedText = preprocessTextForRAG(parsedText);
                // console.log(`  ├─ Cleaned: ${parsedText.length} → ${cleanedText.length} characters`);

                // // Validate cleaned text
                // if (!cleanedText || cleanedText.length < 100) {
                //     throw new Error("Cleaned text is too short or empty - preprocessing may have failed");
                // }

                // // Create document
                // const document = {
                //     pageContent: cleanedText,
                //     metadata: {
                //         name: form.name,
                //         instruction_url: form.instructions_url,
                //         form_url: form.form_url,
                //         downloaded_at: new Date().toISOString(),
                //         original_length: parsedText.length,
                //         cleaned_length: cleanedText.length,
                //     },
                // };

                // // VECTORIZE IMMEDIATELY
                // await vectorizeDocument(document, embedder);

                // // Mark as success
                // results.success.push(form.name);
                // checkpoint.completed.push(form.name);
                // checkpoint.lastIndex = i;

                // // Save checkpoint after each successful vectorization
                // saveCheckpoint(checkpoint);

                // console.log(`  └─ ✓ Complete and checkpointed!\n`);
            } catch (error) {
                console.error(`[Error] ${form.name}:`, error.message, "\n");
                results.failed.push({ name: form.name, error: error.message });
                checkpoint.failed.push({ name: form.name, error: error.message });
                checkpoint.lastIndex = i;

                // Save checkpoint even on failure
                saveCheckpoint(checkpoint);
            }
        }

        // Summary
        console.log(`\n==================== SUMMARY ====================`);
        console.log(`✓ Successfully processed: ${results.success.length}`);
        console.log(`✗ Failed: ${results.failed.length}`);
        console.log(`⊘ Skipped: ${results.skipped.length}`);

        if (results.failed.length > 0) {
            console.log(`\nFailed Forms:`);
            results.failed.forEach((item) => {
                console.log(`  • ${item.name}: ${item.error}`);
            });
        }

        console.log(`\n📁 Checkpoint saved at: ${CHECKPOINT_FILE}`);
        console.log("\n✓ Script completed successfully!");
        process.exit(0);
    } catch (error) {
        console.error("\n✗ Script failed:", error.message);
        console.error(error.stack);
        process.exit(1);
    }
})();