import { Router } from "express";
import { generateFileKnowledgeSession } from "../controller/core/generateFileKnowledgeSession.controller.js";
import { generateKnowledgeGraph } from "../controller/core/generateKnowledgeGraph.controller.js";
import handleSSEChat from "../../socket/main.js";
import { jwtMiddleware } from "../../../middleware/jwt.middleware.js";
import { handleStopChating } from "../controller/core/handleStopChating.js";
import { isReplayMessage } from "../controller/core/isReplayMessage.js";
import { replayContinueStream } from "../controller/core/replayContinueStream.js";
import { mtrMiddleware } from "../../../middleware/mtrMiddleware.js";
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
