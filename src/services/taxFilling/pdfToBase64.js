import fs from 'fs';
import path from 'path';
import { createCanvas } from 'canvas';
import { v4 as uuidv4 } from 'uuid';
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const { getDocument, GlobalWorkerOptions } = require("pdfjs-dist/legacy/build/pdf.js");
GlobalWorkerOptions.workerSrc = require.resolve("pdfjs-dist/legacy/build/pdf.worker.js");
// Helper to sanitize if you still need it somewhere
const sanitizeNameForPath = (str) => str.replace(/[^a-zA-Z0-9_-]/g, '_');


export async function snapshotAllPagesToBase64(pdfPath, scale = 2.0) {
    console.log(`\nTaking snapshots of all pages from: ${pdfPath}`);

    const data = new Uint8Array(fs.readFileSync(pdfPath));
    const pdf = await getDocument({ data }).promise;
    const totalPages = pdf.numPages;

    const base64Array = [];

    for (let pageNumber = 1; pageNumber <= totalPages; pageNumber++) {
        console.log(`\nCreating snapshot for page ${pageNumber}/${totalPages}`);

        if (pageNumber < 1 || pageNumber > pdf.numPages) {
            throw new Error(`Page ${pageNumber} out of range (1..${pdf.numPages})`);
        }

        const page = await pdf.getPage(pageNumber);
        const viewport = page.getViewport({ scale });
        const canvas = createCanvas(viewport.width, viewport.height);
        const ctx = canvas.getContext("2d");

        // EXACT samecape your original render call
        await page.render({
            canvasContext: ctx,
            viewport,
            renderInteractiveForms: true
        }).promise;

        // EXACTLY your original annotation logic — 100% unchanged
        const annotations = await page.getAnnotations();
        console.log(`Processing ${annotations.length} form fields on page ${pageNumber}`);

        annotations.forEach((ann) => {
            if (ann.subtype !== "Widget") return;

            const rect = ann.rect; // [llx, lly, urx, ury]
            const x = rect[0] * scale;
            const y = viewport.height - rect[3] * scale; // use top of rect
            const width = (rect[2] - rect[0]) * scale;
            const height = (rect[3] - rect[1]) * scale;

            ctx.font = "16px Arial";
            ctx.fillStyle = "red";
            ctx.textBaseline = "top";

            if (ann.fieldType === "Tx" && ann.fieldValue) {
                // Text field: wrap inside its rectangle
                const words = String(ann.fieldValue).split(/\s+/);
                let line = "";
                let lineHeight = 14;
                let cursorY = y + 2;

                words.forEach((word) => {
                    let testLine = line + word + " ";
                    let { width: testWidth } = ctx.measureText(testLine);
                    if (testWidth > width - 4) {
                        ctx.fillText(line, x + 2, cursorY);
                        line = word + " ";
                        cursorY += lineHeight;
                    } else {
                        line = testLine;
                    }
                });
                if (line) ctx.fillText(line, x + 2, cursorY);

            } else if (ann.fieldType === "Btn") {
                // Checkbox or radio button
                ctx.strokeStyle = "black";
                ctx.strokeRect(x + 2, y + 2, width - 4, height - 4);

                if (ann.checkBox && ann.fieldValue === "Yes") {
                    ctx.fillText("✓", x + 4, y); // draw tick
                }
            } else if (ann.fieldType === "Ch" && ann.fieldValue) {
                // Dropdown / choice
                ctx.fillText(ann.fieldValue, x + 2, y + 2);
            }
        });
        // END OF YOUR ORIGINAL LOGIC — NOTHING CHANGED

        // Convert to base64 with data URI prefix for vision API
        const base64 = canvas.toBuffer("image/png").toString("base64");
        const dataUri = `data:image/png;base64,${base64}`;
        base64Array.push(dataUri);

        console.log(`Page ${pageNumber} → base64 ready`);
    }

    console.log(`\nAll ${totalPages} pages converted to base64`);
    return base64Array; // string[] with data URI prefix
}