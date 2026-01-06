import { Router } from "express";
import { jwtMiddleware } from "../../../middleware/jwt.middleware.js";
import { startNewTask } from "../controller/manus/startNewTask.js";
import { pollTask } from "../controller/manus/pollTask.js";
import { fileUploadPresignedUrl } from "../controller/manus/fileUploadPresignedUrl.js";
import { convertHtmlToPpt } from "../controller/manus/convertHtmlToPpt.js";

const manusRoute = Router();

manusRoute.route("/start-content-task").post(
    jwtMiddleware,
    startNewTask
)

manusRoute.route("/get-presigned-url").post(
    jwtMiddleware,
    fileUploadPresignedUrl
)

manusRoute.route("/poll-content-task").post(
    jwtMiddleware,
    pollTask
)

manusRoute.route("/convert-html-to-ppt").post(
    jwtMiddleware,
    convertHtmlToPpt
)

export default manusRoute;