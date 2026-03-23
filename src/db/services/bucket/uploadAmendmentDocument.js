import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { amendmentDocument } from "./bucketNames.js";
import fs from 'fs/promises'
export async function uploadAmendmentDocument(localPath, destPath) {
    try {
        const supabaseClient = await getSupabaseClient();
        const f = await fs.readFile(localPath)
        const { data, error } = await supabaseClient
            .storage
            .from(amendmentDocument)
            .upload(destPath, f, {
                contentType: "application/pdf",
                upsert: true
            });
        if (error) {
            console.error("Error uploading amendment document:", error);
            throw error;
        }
        const image = supabaseClient
            .storage
            .from(amendmentDocument)
            .getPublicUrl(destPath);
        return image.data.publicUrl;
    } catch (error) {
        console.error("Error uploading amendment document:", error);
        throw error;
    }
}