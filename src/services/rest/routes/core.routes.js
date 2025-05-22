import { Router } from "express";
import { generateFileKnowledgeSession } from "../controller/core/generateFileKnowledgeSession.controller.js";
import { generateKnowledgeGraph } from "../controller/core/generateKnowledgeGraph.controller.js";
// landing Route :

const core = Router();

// module : file upload knowledge graph
core.route("/generateKnowledgeSession").get(generateFileKnowledgeSession);
core.route("/generateKnowledgeGraph").post(generateKnowledgeGraph);
// core.use("/")

export { core };
