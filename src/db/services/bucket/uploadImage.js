import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { images } from "./bucketNames.js";
import fs from 'fs/promises';
export async function uploadImage(localPath, destPath) {
    try {
        console.log("Uploading image:", localPath);
        console.log("Destination path:", destPath);
        const supabaseClient = await getSupabaseClient();
        const f = await fs.readFile(localPath);
        const { data, error } = await supabaseClient
            .storage
            .from(images)
            .upload(destPath, f, {
                contentType: 'image/png',
                upsert: true
            });
        if (error) throw error;
        const image = supabaseClient
            .storage
            .from(images)
            .getPublicUrl(destPath);
        return image.data.publicUrl;
    } catch (error) {
        console.error("Error uploading image:", error);
        throw error;
    }
}
