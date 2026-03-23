import https from "https";
import http from "http";
import { getSupabaseClient } from "../../db/connections/connectdb.db.js";
import { taxfillingdocument } from "../../db/services/bucket/bucketNames.js";

const FINAL_IRS_FORMS_2025 = [
    { name: "Form 5500", url: "https://www.dol.gov/sites/dolgov/files/ebsa/employers-and-advisers/plan-administration-and-compliance/reporting-and-filing/form-5500/2024-form-5500.pdf" },

    // { name: "Form 1040", url: "https://www.irs.gov/pub/irs-pdf/f1040.pdf" },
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
 * Sanitize filename for safe storage
 * @param {string} fileName - Original filename
 * @returns {string}
 */
function sanitizeFileName(fileName) {
    return fileName
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9\-_.]/g, "")
        .substring(0, 100);
}

/**
 * Upload PDF to Supabase bucket
 * @param {Buffer} fileBuffer - PDF file buffer
 * @param {string} destPath - Destination path in bucket
 * @returns {Promise<string>}
 */
async function uploadPDFToSupabase(fileBuffer, destPath) {
    try {
        const supabaseClient = await getSupabaseClient();

        const { data, error } = await supabaseClient
            .storage
            .from(taxfillingdocument)
            .upload(destPath, fileBuffer, {
                contentType: "application/pdf",
                upsert: true,
            });

        if (error) throw error;

        return data.path;
    } catch (error) {
        console.error(`[Upload Error] ${destPath}:`, error.message);
        throw error;
    }
}

/**
 * Download and upload all IRS forms
 */
async function downloadAndUploadAllForms() {
    const results = {
        success: [],
        failed: [],
        skipped: [],
    };

    console.log(`[Start] Downloading ${FINAL_IRS_FORMS_2025.length} IRS forms...`);
    console.log(`[Bucket] Uploading to: ${taxfillingdocument}\n`);

    for (let i = 0; i < FINAL_IRS_FORMS_2025.length; i++) {
        const form = FINAL_IRS_FORMS_2025[i];
        const sanitizedName = sanitizeFileName(form.name);
        const destPath = `irs-forms-2025/${sanitizedName}.pdf`;

        try {
            // Skip non-PDF URLs
            if (form.url.includes("fincen.gov") || form.url.includes("filerUpload")) {
                console.log(`[Skip] ${form.name} (${i + 1}/${FINAL_IRS_FORMS_2025.length}) - Not a direct PDF URL`);
                results.skipped.push({ name: form.name, reason: "Not a direct PDF URL" });
                continue;
            }

            console.log(`[Download] ${form.name} (${i + 1}/${FINAL_IRS_FORMS_2025.length})...`);

            const pdfBuffer = await downloadPDF(form.url);
            console.log(`  ├─ Downloaded: ${(pdfBuffer.length / 1024).toFixed(2)} KB`);

            const uploadPath = await uploadPDFToSupabase(pdfBuffer, destPath);
            console.log(`  └─ Uploaded: ${uploadPath}\n`);

            results.success.push({ name: form.name, path: uploadPath, size: pdfBuffer.length });
        } catch (error) {
            console.error(`[Error] ${form.name}:`, error.message, "\n");
            results.failed.push({ name: form.name, error: error.message });
        }
    }

    // Summary
    console.log("\n==================== SUMMARY ====================");
    console.log(`✓ Success: ${results.success.length}`);
    console.log(`✗ Failed: ${results.failed.length}`);
    console.log(`⊘ Skipped: ${results.skipped.length}`);

    if (results.failed.length > 0) {
        console.log("\nFailed Downloads:");
        results.failed.forEach((item) => {
            console.log(`  • ${item.name}: ${item.error}`);
        });
    }

    if (results.skipped.length > 0) {
        console.log("\nSkipped Forms:");
        results.skipped.forEach((item) => {
            console.log(`  • ${item.name}: ${item.reason}`);
        });
    }

    console.log("\nSuccessfully uploaded forms:");
    results.success.forEach((item) => {
        console.log(`  • ${item.name} (${(item.size / 1024).toFixed(2)} KB)`);
    });

    return results;
}

// Run the script
downloadAndUploadAllForms()
    .then(() => {
        console.log("\n✓ Script completed successfully!");
        process.exit(0);
    })
    .catch((error) => {
        console.error("\n✗ Script failed:", error);
        process.exit(1);
    });
