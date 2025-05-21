import { Router } from "express";
import { getUserPersonalKnowledgeStatus } from "../controller/personalKnowledge/getUserPersonalKnowledgeStatus.js";
import { toggleUserPersonalKnowledgeStatus } from "../controller/personalKnowledge/toggleUserPersonalKnowledgeStatus.js";

const personalKnowledgeRoute = Router()


personalKnowledgeRoute.route("/getUserPersonalKnowledgeStatus").post(getUserPersonalKnowledgeStatus)

personalKnowledgeRoute.route("/toggleUserPersonalKnowledgeStatus").post(toggleUserPersonalKnowledgeStatus)


export { personalKnowledgeRoute };