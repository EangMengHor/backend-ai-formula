import https from "https";
import http from "http";
import fs from "fs";
import path from "path";
import { createCanvas } from "canvas";
import { createRequire } from "module";
import { getSupabaseClient } from "../../db/connections/connectdb.db.js";
import { taxfillingdocument } from "../../db/services/bucket/bucketNames.js";

const require = createRequire(import.meta.url);
const { getDocument, GlobalWorkerOptions } = require("pdfjs-dist/legacy/build/pdf.js");
GlobalWorkerOptions.workerSrc = require.resolve("pdfjs-dist/legacy/build/pdf.worker.js");

const FINAL_IRS_FORMS_2025 = [
    { name: "Form 5500", url: "https://www.dol.gov/sites/dolgov/files/ebsa/employers-and-advisers/plan-administration-and-compliance/reporting-and-filing/form-5500/2024-form-5500.pdf" },
    // { name: "Form 1040-SR", url: "https://www.irs.gov/pub/irs-pdf/f1040s.pdf" },
    // { name: "Schedule 1", url: "https://www.irs.gov/pub/irs-pdf/f1040s1.pdf" },
    // { name: "Schedule 2", url: "https://www.irs.gov/pub/irs-pdf/f1040s2.pdf" },
    // { name: "Schedule 3", url: "https://www.irs.gov/pub/irs-pdf/f1040s3.pdf" },
    // { name: "Schedule A", url: "https://www.irs.gov/pub/irs-pdf/f1040sa.pdf" },
    // { name: "Schedule B", url: "https://www.irs.gov/pub/irs-pdf/f1040sb.pdf" },
    // { name: "Schedule C", url: "https://www.irs.gov/pub/irs-pdf/f1040sc.pdf" },
    // { name: "Schedule D", url: "https://www.irs.gov/pub/irs-pdf/f1040sd.pdf" },
    // { name: "Form 8949", url: "https://www.irs.gov/pub/irs-pdf/f8949.pdf" },
    // { name: "Schedule E", url: "https://www.irs.gov/pub/irs-pdf/f1040se.pdf" },
    // { name: "Schedule F", url: "https://www.irs.gov/pub/irs-pdf/f1040sf.pdf" },
    // { name: "Schedule SE", url: "https://www.irs.gov/pub/irs-pdf/f1040sse.pdf" },
    // { name: "Schedule 8812", url: "https://www.irs.gov/pub/irs-pdf/f8812.pdf" },
    // { name: "Form 8995", url: "https://www.irs.gov/pub/irs-pdf/f8995.pdf" },
    // { name: "Form 8995-A", url: "https://www.irs.gov/pub/irs-pdf/f8995a.pdf" },
    // { name: "Form 2441", url: "https://www.irs.gov/pub/irs-pdf/f2441.pdf" },
    // { name: "Form 6251", url: "https://www.irs.gov/pub/irs-pdf/f6251.pdf" },
    // { name: "Form 8863", url: "https://www.irs.gov/pub/irs-pdf/f8863.pdf" },
    // { name: "Form 8862", url: "https://www.irs.gov/pub/irs-pdf/f8862.pdf" },
    // { name: "Form 8962", url: "https://www.irs.gov/pub/irs-pdf/f8962.pdf" },
    // { name: "Form 8960", url: "https://www.irs.gov/pub/irs-pdf/f8960.pdf" },
    // { name: "Form 8889", url: "https://www.irs.gov/pub/irs-pdf/f8889.pdf" },
    // { name: "Form 5329", url: "https://www.irs.gov/pub/irs-pdf/f5329.pdf" },
    // { name: "Form 4562", url: "https://www.irs.gov/pub/irs-pdf/f4562.pdf" },
    // { name: "Form 4797", url: "https://www.irs.gov/pub/irs-pdf/f4797.pdf" },
    // { name: "Form 8829", url: "https://www.irs.gov/pub/irs-pdf/f8829.pdf" },
    // { name: "Form 461", url: "https://www.irs.gov/pub/irs-pdf/f461.pdf" },
    // { name: "Form W-2 Input", url: "https://www.irs.gov/pub/irs-pdf/fw2.pdf" },
    // { name: "Form 1099 Series Input", url: "https://www.irs.gov/pub/irs-pdf/i1099gi.pdf" },
    // { name: "Form 1040-ES", url: "https://www.irs.gov/pub/irs-pdf/f1040es.pdf" },
    // { name: "Form 4868", url: "https://www.irs.gov/pub/irs-pdf/f4868.pdf" },
    // { name: "Form 1040-X", url: "https://www.irs.gov/pub/irs-pdf/f1040x.pdf" },
    // { name: "Form 1310", url: "https://www.irs.gov/pub/irs-pdf/f1310.pdf" },
    // { name: "Schedule H", url: "https://www.irs.gov/pub/irs-pdf/f1040sh.pdf" },
    // { name: "Form 2555", url: "https://www.irs.gov/pub/irs-pdf/f2555.pdf" },
    // { name: "Form 8938", url: "https://www.irs.gov/pub/irs-pdf/f8938.pdf" },
    // { name: "Form 1116", url: "https://www.irs.gov/pub/irs-pdf/f1116.pdf" },
    // { name: "Form 4835", url: "https://www.irs.gov/pub/irs-pdf/f4835.pdf" },
    // { name: "Form 6252", url: "https://www.irs.gov/pub/irs-pdf/f6252.pdf" },
    // { name: "Form 8606", url: "https://www.irs.gov/pub/irs-pdf/f8606.pdf" },
    // { name: "Form 8283", url: "https://www.irs.gov/pub/irs-pdf/f8283.pdf" },
    // { name: "Form 8379", url: "https://www.irs.gov/pub/irs-pdf/f8379.pdf" },
    // { name: "Form 8853", url: "https://www.irs.gov/pub/irs-pdf/f8853.pdf" },
    // { name: "Form 8880", url: "https://www.irs.gov/pub/irs-pdf/f8880.pdf" },
    // { name: "Form 8885", url: "https://www.irs.gov/pub/irs-pdf/f8885.pdf" },
    // { name: "Form 9465", url: "https://www.irs.gov/pub/irs-pdf/f9465.pdf" },
    // { name: "Schedule J", url: "https://www.irs.gov/pub/irs-pdf/f1040sj.pdf" },
    // { name: "Schedule R", url: "https://www.irs.gov/pub/irs-pdf/f1040sr.pdf" },
    // { name: "Form 8839", url: "https://www.irs.gov/pub/irs-pdf/f8839.pdf" },
    // { name: "Form 5695", url: "https://www.irs.gov/pub/irs-pdf/f5695.pdf" },
    // { name: "Form 8936", url: "https://www.irs.gov/pub/irs-pdf/f8936.pdf" },
    // { name: "Schedule EIC", url: "https://www.irs.gov/pub/irs-pdf/f1040sei.pdf" },
    // { name: "Form 4684", url: "https://www.irs.gov/pub/irs-pdf/f4684.pdf" },
    // { name: "Form 3903", url: "https://www.irs.gov/pub/irs-pdf/f3903.pdf" },
    // { name: "Form 8615", url: "https://www.irs.gov/pub/irs-pdf/f8615.pdf" },
    // { name: "Form 8814", url: "https://www.irs.gov/pub/irs-pdf/f8814.pdf" },
    // { name: "Schedule 1-A", url: "https://www.irs.gov/pub/irs-dft/f1040s1a--dft.pdf", note: "2025 Draft - Update to final" },
    // { name: "Form 3800", url: "https://www.irs.gov/pub/irs-pdf/f3800.pdf" }
];

/**
 * Sanitize form name for use in file paths
 * @param {string} name - Form name
 * @returns {string}
 */
function sanitizeFormName(name) {
    return String(name ?? "")
        .replace(/[^a-zA-Z0-9-_]/g, "_")
        .replace(/_+/g, "_")
        .slice(0, 128);
}

/**
 * Download PDF from URL and return buffer
 * @param {string} url - URL to download from
 * @returns {Promise<Buffer>}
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
 * Generate snapshot of a PDF page and upload to Supabase
 * @param {Uint8Array} pdfData - PDF file data
 * @param {number} pageNumber - Page number to snapshot
 * @param {string} formName - Form name for path
 * @param {number} scale - Scale factor for rendering
 * @returns {Promise<string>} - Upload path
 */
async function snapshotAndUpload(pdfData, pageNumber, formName, scale = 2.0) {
    console.log(`  📷 Creating snapshot for page ${pageNumber}`);

    const pdf = await getDocument({ data: pdfData }).promise;

    if (pageNumber < 1 || pageNumber > pdf.numPages) {
        throw new Error(`Page ${pageNumber} out of range (1..${pdf.numPages})`);
    }

    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale });
    const canvas = createCanvas(viewport.width, viewport.height);
    const ctx = canvas.getContext("2d");

    // Render the page
    await page.render({
        canvasContext: ctx,
        viewport,
        renderInteractiveForms: false // Don't render form fields, just the blank form
    }).promise;

    // Create temporary file
    const tmpDir = "uploads/temp-snapshots";
    if (!fs.existsSync(tmpDir)) {
        fs.mkdirSync(tmpDir, { recursive: true });
    }

    const tmpFile = path.join(tmpDir, `${sanitizeFormName(formName)}_page_${pageNumber}.png`);
    fs.writeFileSync(tmpFile, canvas.toBuffer("image/png"));

    // Upload to Supabase
    const sanitizedFormName = sanitizeFormName(formName);
    const remotePath = `IRS-FORM-SNAPSHOT/${sanitizedFormName}/${sanitizedFormName}_PAGE_${pageNumber}.png`;

    const supabaseClient = await getSupabaseClient();
    const fileBuffer = fs.readFileSync(tmpFile);

    const { data, error } = await supabaseClient
        .storage
        .from(taxfillingdocument)
        .upload(remotePath, fileBuffer, {
            contentType: "image/png",
            upsert: true,
        });

    if (error) {
        throw new Error(`Upload failed: ${error.message}`);
    }

    // Clean up temporary file
    try {
        fs.unlinkSync(tmpFile);
    } catch (e) {
        // Ignore cleanup errors
    }

    console.log(`  ✅ Uploaded: ${remotePath}`);
    return data.path;
}

/**
 * Process a single form - download, snapshot all pages, upload
 * @param {Object} form - Form object with name and url
 * @returns {Promise<Object>} - Result object
 */
async function processForm(form) {
    const result = {
        name: form.name,
        success: false,
        pages: 0,
        snapshots: [],
        error: null
    };

    try {
        console.log(`\n[Processing] ${form.name}...`);

        // Download PDF
        console.log(`  ⬇️  Downloading from ${form.url}`);
        const pdfBuffer = await downloadPDF(form.url);
        console.log(`  ✓ Downloaded: ${(pdfBuffer.length / 1024).toFixed(2)} KB`);

        // Load PDF to get page count
        const pdfData = new Uint8Array(pdfBuffer);
        const pdf = await getDocument({ data: pdfData }).promise;
        const totalPages = pdf.numPages;
        console.log(`  📄 Total pages: ${totalPages}`);

        // Generate snapshots for all pages
        for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
            const uploadPath = await snapshotAndUpload(pdfData, pageNum, form.name);
            result.snapshots.push(uploadPath);
        }

        result.success = true;
        result.pages = totalPages;
        console.log(`✅ Completed ${form.name} - ${totalPages} pages processed`);

    } catch (error) {
        result.error = error.message;
        console.error(`❌ Failed ${form.name}: ${error.message}`);
    }

    return result;
}

/**
 * Main function to process all forms
 */
async function processAllForms() {
    const results = {
        success: [],
        failed: [],
        totalPages: 0,
        totalSnapshots: 0
    };

    console.log(`\n${"=".repeat(60)}`);
    console.log(`🚀 Starting IRS Forms Snapshot Generation`);
    console.log(`📊 Total forms to process: ${FINAL_IRS_FORMS_2025.length}`);
    console.log(`📦 Bucket: ${taxfillingdocument}`);
    console.log(`${"=".repeat(60)}\n`);

    for (let i = 0; i < FINAL_IRS_FORMS_2025.length; i++) {
        const form = FINAL_IRS_FORMS_2025[i];
        console.log(`\n[${i + 1}/${FINAL_IRS_FORMS_2025.length}] Processing ${form.name}...`);

        const result = await processForm(form);

        if (result.success) {
            results.success.push(result);
            results.totalPages += result.pages;
            results.totalSnapshots += result.snapshots.length;
        } else {
            results.failed.push(result);
        }

        // Small delay to avoid overwhelming the server
        await new Promise(resolve => setTimeout(resolve, 500));
    }

    // Print summary
    console.log(`\n${"=".repeat(60)}`);
    console.log(`📊 SUMMARY`);
    console.log(`${"=".repeat(60)}`);
    console.log(`✅ Successfully processed: ${results.success.length} forms`);
    console.log(`❌ Failed: ${results.failed.length} forms`);
    console.log(`📄 Total pages processed: ${results.totalPages}`);
    console.log(`📸 Total snapshots uploaded: ${results.totalSnapshots}`);
    console.log(`${"=".repeat(60)}\n`);

    if (results.failed.length > 0) {
        console.log(`\n❌ Failed Forms:`);
        results.failed.forEach((item) => {
            console.log(`  • ${item.name}: ${item.error}`);
        });
    }

    console.log(`\n✅ Successfully Processed Forms:`);
    results.success.forEach((item) => {
        console.log(`  • ${item.name} (${item.pages} pages, ${item.snapshots.length} snapshots)`);
    });

    return results;
}

// Run the script
processAllForms()
    .then(() => {
        console.log("\n✓ Script completed successfully!");
        process.exit(0);
    })
    .catch((error) => {
        console.error("\n✗ Script failed:", error);
        process.exit(1);
    });
