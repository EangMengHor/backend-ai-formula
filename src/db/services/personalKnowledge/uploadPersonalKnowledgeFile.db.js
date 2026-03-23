import { getSupabaseClient } from "../../connections/connectdb.db.js";
import axios from "axios";

const ENQUEUE_API_ROUTE = `${process.env.BULL_MQ_PROJECT_URL}/enqueue-personal-knowledge-job`;

async function enqueuePersonalKnowledgeJob(fileData) {
  try {
    const response = await axios.post(ENQUEUE_API_ROUTE, fileData, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error enqueueing job:", error.message);
    throw new Error("Failed to enqueue job for processing");
  }
}

export async function uploadPersonalKnowledgeFile(
  userId,
  collectionId,
  filePath,
  bucketName,
  password
) {
  try {
    const supabaseClient = await getSupabaseClient();

    // Get the public URL for the file from Supabase storage
    const {
      data: { publicUrl },
      error: urlError,
    } = supabaseClient.storage.from(bucketName).getPublicUrl(filePath);

    if (urlError) {
      console.error("Error getting public URL:", urlError);
      throw new Error("Failed to get file URL");
    }

    // Store file metadata in the database
    const { data: dbData, error: dbError } = await supabaseClient
      .from("personalknowledgefiles")
      .insert({
        userid: userId,
        collectionId: collectionId,
        filepath: filePath,
        bucketname: bucketName,
        status: "queued",
        createdat: new Date().toISOString(),
        password: password,
      })
      .select("*")
      .single();

    if (dbError) {
      console.error("Error storing file metadata in database:", dbError);
      throw new Error("Failed to store file metadata");
    }

    // Add the file to the processing queue
    await enqueuePersonalKnowledgeJob({
      filepath: filePath,
      bucketname: bucketName,
      userid: userId,
      collectionId: collectionId,
      dbId: dbData.id,
      password: password,
    });

    return {
      id: dbData.id,
      filepath: filePath,
      bucketname: bucketName,
      userid: userId,
      collectionId: collectionId,
      publicurl: publicUrl,
      status: "queued",
    };
  } catch (error) {
    console.error("Error in uploadPersonalKnowledgeFile:", error);
    throw error;
  }
}

// Helper function to get content type based on file extension
function getContentType(fileExtension) {
  const contentTypes = {
    ".pdf": "application/pdf",
    ".doc": "application/msword",
    ".docx":
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".xls": "application/vnd.ms-excel",
    ".xlsx":
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".txt": "text/plain",
    ".csv": "text/csv",
  };

  return (
    contentTypes[fileExtension.toLowerCase()] || "application/octet-stream"
  );
}
