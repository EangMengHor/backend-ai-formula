import { Router } from "express";
import { jwtMiddleware } from "../middleware/jwt.middleware.js";
import { getFormByPersonaId } from "../controllers/mtrPersona/getFormByPersonaId.js";
import { getAllPersonas } from "../controllers/mtrPersona/getAllPersona.js";
import { personaStoreFormData } from "../controllers/mtrPersona/personaStoreFormData.js";
import { personaChat } from "../controllers/mtrPersona/personaChat.js";
import { mtrMiddleware } from "../middleware/mtr/mtrMiddleware.js";
import { getSessionChatHistory } from "../controllers/mtrPersona/getSessionChatHistory.js";

const mtrPersonaService = Router()


mtrPersonaService.route("/get-all-personas").get(
    jwtMiddleware,
    getAllPersonas
)

mtrPersonaService.route("/get-persona-form-by-id/:personaId").get(
    jwtMiddleware,
    getFormByPersonaId
)

mtrPersonaService.route("/persona-chat").post(
    jwtMiddleware,
    (req, res, next) => mtrMiddleware(4, req, res, next), // 5 credits per calculation
    personaChat
)

mtrPersonaService.route("/persona-form-submit").post(
    jwtMiddleware,
    personaStoreFormData
)

mtrPersonaService.route("/get-session-chat-history").post(
    jwtMiddleware,
    getSessionChatHistory
)

mtrPersonaService.route("")
export default mtrPersonaService;