import { Router } from "express";
import multer from "multer";
import { getUserPersonalKnowledgeStatus } from "../controllers/personalKnowledge/getUserPersonalKnowledgeStatus.js";
import { toggleUserPersonalKnowledgeStatus } from "../controllers/personalKnowledge/toggleUserPersonalKnowledgeStatus.js";
import { uploadPersonalKnowledge } from "../controllers/personalKnowledge/uploadPersonalKnowledge.js";
import { getUserPersonalKnowledge } from "../controllers/personalKnowledge/getUserPersonalKnowledge.js";
import { generatePresignedUrlForKnowledgeFileController } from "../controllers/personalKnowledge/generatePresignedUrlForKnowledgeFile.js";
import { getUserPersonalKnowledgeFilesController } from "../controllers/personalKnowledge/getUserPersonalKnowledgeFiles.js";
import { checkIfFileHasPassword } from "../controllers/personalKnowledge/checkIfFileHasPassword.js";
import { createUserPersonalKnowledge } from "../controllers/personalKnowledge/createUserPersonalKnowledge.js";
import { updateUserPersonalKnowledge } from "../controllers/personalKnowledge/updateUserPersonalKnowledge.js";
import { deleteUserPersonalKnowledge } from "../controllers/personalKnowledge/deleteUserPersonalKnowledge.js";
import { getUserPersonalKnowledgeCollection } from "../db/services/personalKnowledge/collection/getUserPersonalKnowledgeCollection.db.js";
import API_ENDPOINT from "../../constants/API_ENDPOINT.js";
import { tokenCheckAndShrink } from "../controllers/personalKnowledge/tokenCheckAndShrink.js";
import { getVectorStoredata } from "../controllers/personalKnowledge/getVectorStoreData.js";
import {
    startProcessingKnowledge,
    getProcessingProgress,
    cancelProcessingJob,
    getCollectionVectorStats,
    getKnowledgeJobDetails  // Add this import
} from "../controllers/personalKnowledge/vectorStoreScraper.js";
import { vectorStoreStatusPolling } from "../controllers/personalKnowledge/vectorStoreStatusPolling.js";

const personalKnowledgeRoute = Router();

// Configure multer for memory storage (since we need the buffer)
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 50 * 1024 * 1024, // 50MB limit
    },
});

personalKnowledgeRoute
    .route("/getUserPersonalKnowledgeStatus")
    .get(getUserPersonalKnowledgeStatus);

personalKnowledgeRoute
    .route("/createUserPersonalKnowledge")
    .post(createUserPersonalKnowledge);

personalKnowledgeRoute
    .route("/updateUserPersonalKnowledge/:collectionId/:userId")
    .put(updateUserPersonalKnowledge);

personalKnowledgeRoute
    .route("/getUserPersonalKnowledge/:userId")
    .get(getUserPersonalKnowledge);

personalKnowledgeRoute
    .route("/deleteUserPersonalKnowledge/:collectionId/:userId")
    .delete(deleteUserPersonalKnowledge);

personalKnowledgeRoute
    .route("/toggleUserPersonalKnowledgeStatus")
    .post(toggleUserPersonalKnowledgeStatus);

// Route for uploading a file URL for personal knowledge
personalKnowledgeRoute.route("/upload").post(uploadPersonalKnowledge);

// Route for generating pre-signed URLs for file upload
personalKnowledgeRoute
    .route("/generatePresignedUrl")
    .post(generatePresignedUrlForKnowledgeFileController);

// Route for getting user's personal knowledge files list
personalKnowledgeRoute
    .route("/files/:userId")
    .get(getUserPersonalKnowledgeFilesController);

// Route for checking if a file has a password
personalKnowledgeRoute
    .route("/checkIfFileHasPassword")
    .post(upload.single("file"), checkIfFileHasPassword);

personalKnowledgeRoute
    .route(API_ENDPOINT.PERSONAL_KNOWLEDGE.READ_COLLECTION_BY_ID)
    .get(getUserPersonalKnowledgeCollection);

personalKnowledgeRoute.route("/getVectorStoreData/:collectionId").get(getVectorStoredata)

personalKnowledgeRoute.route("/tokenCheckAndShrink").post(tokenCheckAndShrink)

// Vector store scraper API routes using Perplexity, Firecrawl, and Pinecone
personalKnowledgeRoute.route("/start-processing-knowledge").post(startProcessingKnowledge);
personalKnowledgeRoute.route("/progress-update-knowledge/:jobId").get(vectorStoreStatusPolling);
personalKnowledgeRoute.route("/cancel-processing-knowledge/:jobId").post(cancelProcessingJob);
personalKnowledgeRoute.route("/vector-stats/:userId/:collectionId").get(getCollectionVectorStats);
personalKnowledgeRoute.route("/job-details/:jobId").get(getKnowledgeJobDetails); // Add comprehensive job details route

export { personalKnowledgeRoute };
