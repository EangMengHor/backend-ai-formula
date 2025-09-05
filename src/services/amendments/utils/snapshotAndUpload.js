// snapshotAndUpload.js (ESM, Node 18+)
import fs from "fs";
import path from "path";
import { createCanvas } from "canvas";
import { createRequire } from "module";
import { uploadImage } from "../../../db/services/bucket/uploadImage.js";
import { v4 as uuidv4 } from "uuid";

// ✅ Load the CJS legacy build *only*
const require = createRequire(import.meta.url);
const { getDocument, GlobalWorkerOptions } = require("pdfjs-dist/legacy/build/pdf.js");

// ✅ Point worker to legacy worker
GlobalWorkerOptions.workerSrc = require.resolve("pdfjs-dist/legacy/build/pdf.worker.js");

/**
 * Render a specific PDF page to PNG and upload to Supabase
 * @param {string} pdfPath - Local path to the PDF
 * @param {number} pageNumber - Page number (1-based)
 * @param {string} destPath - Base destination path in Supabase bucket
 * @param {number} scale - Render scale (higher = sharper, default=2.0)
 */
export async function snapshotAndUpload(pdfPath, pageNumber, destPath, scale = 2.0) {
  // Read PDF
  const data = new Uint8Array(fs.readFileSync(pdfPath));
  const pdf = await getDocument({ data }).promise;

  if (pageNumber < 1 || pageNumber > pdf.numPages) {
    throw new Error(`Page ${pageNumber} out of range (1..${pdf.numPages})`);
  }

  // Render page to canvas
  const page = await pdf.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = createCanvas(viewport.width, viewport.height);
  const ctx = canvas.getContext("2d");
  await page.render({ canvasContext: ctx, viewport }).promise;

  // ✅ Generate unique filename (avoids collisions in parallel runs)
  const uniqueId = uuidv4();
  const baseName = path.basename(pdfPath, path.extname(pdfPath)); // e.g. "f1040x"
  const tmpFile = path.join(
    process.cwd(),
    `snap-${baseName}-p${pageNumber}-${uniqueId}.png`
  );

  // Save PNG locally
  fs.writeFileSync(tmpFile, canvas.toBuffer("image/png"));

  // ✅ Use unique remote path as well
  const remotePath = `${destPath}-p${pageNumber}-${uniqueId}`;
  const result = await uploadImage(tmpFile, remotePath);

  // Cleanup
  try {
    fs.unlinkSync(tmpFile);
  } catch (e) {
    console.warn("⚠️ Temp file cleanup failed:", tmpFile, e?.message || e);
  }

  return result;
}
