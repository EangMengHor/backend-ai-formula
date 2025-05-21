import { Router } from 'express';
import { uploadPersonalKnowledge } from '../controller/personal-knowledge/uploadPersonalKnowledge.controller.js';
import { getUserPersonalKnowledge } from '../controller/personal-knowledge/getUserPersonalKnowledge.controller.js';

const personalKnowledgeRoutes = Router();

// Route for uploading a file URL for personal knowledge
personalKnowledgeRoutes.route('/upload').post(uploadPersonalKnowledge);

// Route for getting user's personal knowledge files
personalKnowledgeRoutes.route('/check/:userId').get(getUserPersonalKnowledge);

export { personalKnowledgeRoutes };
