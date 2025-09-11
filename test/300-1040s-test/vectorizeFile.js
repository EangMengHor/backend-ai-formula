import fs from "fs";
import path from "path";
import axios from "axios";
import FormData from "form-data";
import mime from "mime-types";

const vectorizeDocument = "https://backend.jamesscott.tech/webhook/vectorize-documents";

function response(success, message, data) {
    return { success, message, data };
}

export async function vectorizeOneFile(filePath, sessionId, type = "chat") {
    try {
        console.log("Loading file from path:", filePath);

        if (!fs.existsSync(filePath)) {
            throw new Error(`File not found: ${filePath}`);
        }

        const filename = path.basename(filePath);

        // Validate that this is actually a valid PDF file
        // Look for PDF signature in first 20 bytes to handle files with prefixes
        const buffer = fs.readFileSync(filePath);
        const first20 = buffer.subarray(0, 20);
        const pdfSignatureIndex = first20.indexOf(Buffer.from('%PDF'));

        let finalBuffer = buffer;

        if (pdfSignatureIndex === -1) {
            console.log(`⚠️ No PDF signature found in first 20 bytes: ${filename}`);
            throw new Error(`Invalid PDF file: ${filename} - No PDF signature found`);
        } else if (pdfSignatureIndex > 0) {
            console.log(`📄 PDF signature found at offset ${pdfSignatureIndex} in ${filename}`);
            console.log(`🔧 Stripping ${pdfSignatureIndex} prefix bytes for backend compatibility`);
            // Strip the prefix bytes to make it backend-compatible
            finalBuffer = buffer.subarray(pdfSignatureIndex);
        }

        console.log(`Preparing to upload file: ${filename} with MIME type: application/pdf`);

        // Build FormData with the cleaned PDF buffer
        const formData = new FormData();
        formData.append("data", finalBuffer, {
            filename,
            contentType: "application/pdf",
        });
        formData.append("sessionId", sessionId);
        formData.append("type", type);

        const _response = await axios.post(vectorizeDocument, formData, {
            headers: {
                ...formData.getHeaders(),
            },
        });

        console.log(_response.data, "✅ File vectorized");
        return response(true, "File Vectorized", _response.data);
    } catch (error) {
        console.error("❌ Error vectorizing file:", error.message);
        return response(false, error.message, null);
    }
}
