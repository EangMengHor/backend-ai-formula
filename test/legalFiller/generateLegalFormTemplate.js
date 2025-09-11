import axios from "axios";
import FormData from "form-data";
import fs from "fs"; // note: NOT fs/promises

export async function generateLegalDoc() {
    const api = "https://backend.jamesscott.tech/webhook-test/pdf-ocr";
    const filePath = "./test/legalFiller/f1040sa.pdf";

    try {
        const formData = new FormData();

        // Change 'file' to whatever field name the API expects
        formData.append("data", fs.createReadStream(filePath), {
            filename: "f1040x.pdf",
            contentType: "application/pdf",
        });

        const { data } = await axios.post(api, formData, {
            headers: {
                ...formData.getHeaders(), // sets multipart boundary
            },
        });

        console.log("Success:", data);
        return data;
    } catch (error) {
        console.error("Error:", error.response?.data || error.message);
        throw error;
    }
}

// Example usage:
console.log("Starting document generation...");
console.log(await generateLegalDoc())
