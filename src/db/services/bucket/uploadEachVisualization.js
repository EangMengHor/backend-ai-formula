import { getSupabaseClient } from "../../connections/connectdb.db.js";
import fs from 'fs/promises';
import { visualizationBucket } from "./bucketNames.js";
import { bucketImage } from "../../tables.js";
export async function uploadEachVisualization(localPath, destPath) {
    try {
        const supabaseClient = await getSupabaseClient();
        const fileBuffer = await fs.readFile(localPath);
        const { data, error } = await supabaseClient
            .storage
            .from(visualizationBucket)
            .upload(destPath, fileBuffer, {
                contentType: 'image/png',
                upsert: true
            });

        if (error) throw error;

        const { data: publicData } = supabaseClient
            .storage
            .from(visualizationBucket)
            .getPublicUrl(destPath);

        const { data: dbEntry, error: dbError } = await supabaseClient
            .from(bucketImage)
            .insert([
                {
                    path: data.path,
                    bucketName: visualizationBucket
                }
            ])
            .select("*");

        if (dbError) throw dbError;

        return {
            bucketPath: data.path,
            id: dbEntry?.[0]?.id || null,
            publicURL: publicData?.publicUrl || null
        };
    } catch (error) {
        console.error("Error uploading visualization:", error);
        throw error;
    }
}