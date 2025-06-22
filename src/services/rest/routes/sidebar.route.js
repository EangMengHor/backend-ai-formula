import { Router } from "express";
import { updateChatThreadName } from "../controller/sidebar/updateChatThreadName.js";
import { jwtMiddleware } from "../../../middleware/jwt.middleware.js";
import { deleteChatThread } from "../controller/sidebar/deleteChatThread.js";
// import { jwtMiddleware } from "../../../middleware/jwt.middleware";
// import { updateChatThreadName } from "../controller/sidebar/updateChatThreadName";

const sidebar = Router();

sidebar.route("/deleteChatThread").post(
    jwtMiddleware,
    deleteChatThread
)

sidebar.route("/updateChatThreadName").post(
    jwtMiddleware,
    updateChatThreadName
)

export default sidebar;