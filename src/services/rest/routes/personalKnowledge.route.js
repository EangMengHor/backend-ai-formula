import { Router } from "express";
import multer from "multer";
import { getUserPersonalKnowledgeStatus } from "../controller/personalKnowledge/getUserPersonalKnowledgeStatus.js";
import { toggleUserPersonalKnowledgeStatus } from "../controller/personalKnowledge/toggleUserPersonalKnowledgeStatus.js";
import { uploadPersonalKnowledge } from "../controller/personalKnowledge/uploadPersonalKnowledge.js";
import { getUserPersonalKnowledge } from "../controller/personalKnowledge/getUserPersonalKnowledge.js";
import { generatePresignedUrlForKnowledgeFileController } from "../controller/personalKnowledge/generatePresignedUrlForKnowledgeFile.js";
import { getUserPersonalKnowledgeFilesController } from "../controller/personalKnowledge/getUserPersonalKnowledgeFiles.js";
import { checkIfFileHasPassword } from "../controller/personalKnowledge/checkIfFileHasPassword.js";
import { createUserPersonalKnowledge } from "../controller/personalKnowledge/createUserPersonalKnowledge.js";
import { updateUserPersonalKnowledge } from "../controller/personalKnowledge/updateUserPersonalKnowledge.js";
import { deleteUserPersonalKnowledge } from "../controller/personalKnowledge/deleteUserPersonalKnowledge.js";
import { getUserPersonalKnowledgeCollection } from "../../../db/services/personalKnowledge/collection/getUserPersonalKnowledgeCollection.db.js";
import API_ENDPOINT from "../../../../constants/API_ENDPOINT.js";
import { tokenCheckAndShrink } from "../controller/personalKnowledge/tokenCheckAndShrink.js";
import {
    queryVectorStore, 
    startProcessingKnowledge, 
    getProcessingProgress,
    cancelProcessingJob,
    getCollectionVectorStats,
    getKnowledgeJobDetails,
    testFirecrawlScraping,
    testFirecrawlConnection
} from "../controller/personalKnowledge/vectorStoreScraper.js";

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


personalKnowledgeRoute.route("/tokenCheckAndShrink").post(tokenCheckAndShrink)

// Vector store scraper API routes using Perplexity, Firecrawl, and Pinecone
personalKnowledgeRoute.route("/start-processing-knowledge").post(startProcessingKnowledge);
personalKnowledgeRoute.route("/progress-update-knowledge/:jobId").get(getProcessingProgress);
personalKnowledgeRoute.route("/cancel-processing-knowledge/:jobId").post(cancelProcessingJob);

// Testing and data retrieval APIs for scraped content
personalKnowledgeRoute.route("/query-vector-store").post(queryVectorStore);
personalKnowledgeRoute.route("/vector-stats/:userId/:collectionId").get(getCollectionVectorStats);
personalKnowledgeRoute.route("/job-details/:jobId").get(getKnowledgeJobDetails);

// New test endpoints
personalKnowledgeRoute.route("/test-firecrawl-scraping").post(testFirecrawlScraping);
personalKnowledgeRoute.route("/test-firecrawl-connection").get(testFirecrawlConnection);

export { personalKnowledgeRoute };
