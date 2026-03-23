import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { generatedDocBucket } from "./bucketNames.js";
import fs from 'fs/promises';
export async function uploadGenerateDocument(localPath, destPath, bucket = generatedDocBucket, getPublicUrl = false) {
    try {
        const supabaseClient = await getSupabaseClient();
        const fileBuffer = await fs.readFile(localPath);
        const { data, error } = await supabaseClient
            .storage
            .from(bucket)
            .upload(destPath, fileBuffer, {
                contentType: 'application/pdf',
                upsert: true
            });
        if (error) throw error;
        if (getPublicUrl) {
            const data = supabaseClient.storage.from(bucket).getPublicUrl(destPath);
            console.log("Public URL Data:", data.data.publicUrl);
            return data.data.publicUrl;
        }
        else {
            return data.path;
        }
    } catch (error) {
        console.error("Error uploading generated document:", error);
        throw error;
    }
}