import { Router } from 'express';
import { uploadPersonalKnowledge } from '../controller/personal-knowledge/uploadPersonalKnowledge.controller.js';

const personalKnowledgeRoutes = Router();

// Route for uploading a file URL for personal knowledge
personalKnowledgeRoutes.route('/upload').post(uploadPersonalKnowledge);

export { personalKnowledgeRoutes };
