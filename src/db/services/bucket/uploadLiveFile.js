import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { taxfillingdocument } from "./bucketNames.js";
import fs from 'fs/promises';

/**
 * Upload a live file to bucket and return the public URL
 * @param {string} localPath - Local path of the PDF file
 * @param {string} sessionId - Session ID
 * @param {string} formName - Sanitized form name
 * @returns {Promise<string>} Public URL of the uploaded file
 */
export async function uploadLiveFile(localPath, sessionId, formName) {
    try {
        const supabaseClient = await getSupabaseClient();
        const destPath = `live-files/${sessionId}/${formName}.pdf`;

        const fileBuffer = await fs.readFile(localPath);

        const { data, error } = await supabaseClient
            .storage
            .from(taxfillingdocument)
            .upload(destPath, fileBuffer, {
                contentType: 'application/pdf',
                upsert: true  // Overwrite if exists
            });

        if (error) throw error;

        const publicUrlData = supabaseClient.storage
            .from(taxfillingdocument)
            .getPublicUrl(destPath);

        console.log(`[Live File] Uploaded: ${destPath} -> ${publicUrlData.data.publicUrl}`);
        return publicUrlData.data.publicUrl;
    } catch (error) {
        console.error(`[Live File] Upload error for ${formName}:`, error);
        throw error;
    }
}
