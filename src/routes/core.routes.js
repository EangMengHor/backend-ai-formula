import { Router } from "express";
import { generateFileKnowledgeSession } from "../controllers/core/generateFileKnowledgeSession.controller.js";
import { generateKnowledgeGraph } from "../controllers/core/generateKnowledgeGraph.controller.js";
import handleSSEChat from "../services/socket/main.js";
import { jwtMiddleware } from "../middleware/jwt.middleware.js";
import { handleStopChating } from "../controllers/core/handleStopChating.js";
import { isReplayMessage } from "../controllers/core/isReplayMessage.js";
import { replayContinueStream } from "../controllers/core/replayContinueStream.js";
import { mtrMiddleware } from "../middleware/mtr/mtrMiddleware.js";
// landing Route :

const core = Router();

// module : file upload knowledge graph
core.route("/generateKnowledgeSession").get(generateFileKnowledgeSession);
core.route("/generateKnowledgeGraph").post(generateKnowledgeGraph);
// core.use("/")
core.route("/chating").post(
    jwtMiddleware,
    (req, res, next) => mtrMiddleware(1, req, res, next),
    handleSSEChat
);
core.route("/stopChating").post(
    jwtMiddleware,// <== 🛟security middleware removed
    handleStopChating
)
core.route("/isReplayMessage").post(
    jwtMiddleware, // <== 🛟security middleware removed
    isReplayMessage
);
core.route("/replayContinueStream").post(
    replayContinueStream
)

export { core };
