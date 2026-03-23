import { getSupabaseClient } from "../../connections/connectdb.db.js";
import { taxfillingdocument } from "./bucketNames.js";

/**
 * Delete all live files for a given session from bucket
 * @param {string} sessionId - Session ID
 * @returns {Promise<void>}
 */
export async function deleteLiveFiles(sessionId) {
    try {
        const supabaseClient = await getSupabaseClient();
        const folderPath = `live-files/${sessionId}`;

        // List all files in the session folder
        const { data: fileList, error: listError } = await supabaseClient
            .storage
            .from(taxfillingdocument)
            .list(folderPath);

        if (listError) {
            console.error(`[Live File] Error listing files in ${folderPath}:`, listError);
            throw listError;
        }

        if (!fileList || fileList.length === 0) {
            console.log(`[Live File] No files to delete in ${folderPath}`);
            return;
        }

        // Delete all files in the folder
        const filePaths = fileList.map(file => `${folderPath}/${file.name}`);

        const { data, error: deleteError } = await supabaseClient
            .storage
            .from(taxfillingdocument)
            .remove(filePaths);

        if (deleteError) {
            console.error(`[Live File] Error deleting files:`, deleteError);
            throw deleteError;
        }

        console.log(`[Live File] Deleted ${filePaths.length} files from ${folderPath}`);
    } catch (error) {
        console.error(`[Live File] Delete error for session ${sessionId}:`, error);
        throw error;
    }
}
