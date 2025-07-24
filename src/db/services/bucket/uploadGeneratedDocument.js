import { getSupabaseClient } from "../../connectdb.db.js";
import { generatedDocBucket } from "./bucketNames.js";
import fs from 'fs/promises';
export async function uploadGenerateDocument(localPath, destPath) {
    try {
        const supabaseClient = await getSupabaseClient();
        const fileBuffer = await fs.readFile(localPath);
        const { data, error } = await supabaseClient
            .storage
            .from(generatedDocBucket)
            .upload(destPath, fileBuffer, {
                contentType: 'application/pdf',
                upsert: true
            });
        if (error) throw error;
        return data.path;
    } catch (error) {
        console.error("Error uploading generated document:", error);
        throw error;
    }
}