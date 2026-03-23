import { getSupabaseClient } from "../../connections/connectdb.db.js";

export async function generatePreSignedUrlForKnowledgeFile({
  userId,
  fileName,
  bucketName,
}) {
  try {
    if (!userId || !fileName || !bucketName) {
      throw new Error("userId, fileName, and bucketName are required");
    }

    const supabaseClient = await getSupabaseClient();

    // Generate a unique file path
    const fileExt = fileName.split(".").pop();
    const originalName = fileName.substring(0, fileName.lastIndexOf("."));
    const timestamp = Date.now();
    const filePath = `user/${userId}/${originalName}-${timestamp}.${fileExt}`;

    // Generate signed URL for upload
    const { data, error } = await supabaseClient.storage
      .from(bucketName)
      .createSignedUploadUrl(filePath);

    if (error) {
      console.error("Error generating signed URL:", error);
      throw new Error("Failed to generate signed URL");
    }

    return {
      path: data.path,
      signedUrl: data.signedUrl,
      token: data.token,
    };
  } catch (error) {
    console.error("Error in generatePreSignedUrlForKnowledgeFile:", error);
    throw error;
  }
}
