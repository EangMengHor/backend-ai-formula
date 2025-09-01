// snapshotAndUpload.js (ESM, Node 18+)
import fs from "fs";
import path from "path";
import { createCanvas } from "canvas";
import { createRequire } from "module";
import { uploadImage } from "../../../db/services/bucket/uploadImage.js";
import { v4 as uuidv4 } from 'uuid'
// ✅ Load the CJS legacy build *only*
const require = createRequire(import.meta.url);
const {
    getDocument,
    GlobalWorkerOptions,
} = require("pdfjs-dist/legacy/build/pdf.js");

// ✅ Point worker to legacy worker
GlobalWorkerOptions.workerSrc = require.resolve(
    "pdfjs-dist/legacy/build/pdf.worker.js"
);

// worker is auto-resolved in Node >= 18, no need to set workerSrc
// if you still see errors, explicitly set:

/**
 * Render a specific PDF page to PNG and upload to Supabase
 * @param {string} pdfPath - Local path to the PDF
 * @param {number} pageNumber - Page number (1-based)
 * @param {string} destPath - Destination path in Supabase bucket
 * @param {number} scale - Render scale (higher = sharper, default=2.0)
 */
export async function snapshotAndUpload(pdfPath, pageNumber, destPath, scale = 2.0) {
    // Read PDF
    const data = new Uint8Array(fs.readFileSync(pdfPath));
    const pdf = await pdfjsLib.getDocument({ data }).promise;

    if (pageNumber < 1 || pageNumber > pdf.numPages) {
        throw new Error(`Page ${pageNumber} out of range (1..${pdf.numPages})`);
    }

    // Render page to canvas
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale });
    const canvas = createCanvas(viewport.width, viewport.height);
    const ctx = canvas.getContext("2d");
    await page.render({ canvasContext: ctx, viewport }).promise;

    // Save PNG locally
    const tmpFile = path.join(process.cwd(), `page-${pageNumber}.png`);
    fs.writeFileSync(tmpFile, canvas.toBuffer("image/png"));

    // Upload to Supabase
    console.log(`${destPath}-${uuidv4()}`)
    const result = await uploadImage(tmpFile, `${destPath}-${uuidv4()}`);

    // Optional cleanup
    fs.unlinkSync(tmpFile);

    return result;
}
