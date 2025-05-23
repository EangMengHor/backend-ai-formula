import { Router } from "express";
import { getUserPersonalKnowledgeStatus } from "../controller/personalKnowledge/getUserPersonalKnowledgeStatus.js";
import { toggleUserPersonalKnowledgeStatus } from "../controller/personalKnowledge/toggleUserPersonalKnowledgeStatus.js";
import { uploadPersonalKnowledge } from "../controller/personalKnowledge/uploadPersonalKnowledge.js";
import { getUserPersonalKnowledge } from "../controller/personalKnowledge/getUserPersonalKnowledge.js";
import { generatePresignedUrlForKnowledgeFileController } from "../controller/personalKnowledge/generatePresignedUrlForKnowledgeFile.js";
import { getUserPersonalKnowledgeFilesController } from "../controller/personalKnowledge/getUserPersonalKnowledgeFiles.js";

const personalKnowledgeRoute = Router();

personalKnowledgeRoute
  .route("/getUserPersonalKnowledgeStatus")
  .post(getUserPersonalKnowledgeStatus);

personalKnowledgeRoute
  .route("/toggleUserPersonalKnowledgeStatus")
  .post(toggleUserPersonalKnowledgeStatus);
// Route for uploading a file URL for personal knowledge
personalKnowledgeRoute.route("/upload").post(uploadPersonalKnowledge);

// Route for getting user's personal knowledge files
personalKnowledgeRoute.route("/check/:userId").get(getUserPersonalKnowledge);

// Route for generating pre-signed URLs for file upload
personalKnowledgeRoute
  .route("/generatePresignedUrl")
  .post(generatePresignedUrlForKnowledgeFileController);

// Route for getting user's personal knowledge files list
personalKnowledgeRoute
  .route("/files/:userId")
  .get(getUserPersonalKnowledgeFilesController);
  

export { personalKnowledgeRoute };
