import { Router } from "express";
import { jwtMiddleware } from "../../../middleware/jwt.middleware.js";
import { startNewTask } from "../controller/manus/startNewTask.js";
import { pollTask } from "../controller/manus/pollTask.js";
import { fileUploadPresignedUrl } from "../controller/manus/fileUploadPresignedUrl.js";
import { convertHtmlToPpt } from "../controller/manus/convertHtmlToPpt.js";
import { deployZipToVercel, getVercelDeploymentStatus } from "../controller/manus/deployToVercel.js";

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

// Vercel deployment routes
manusRoute.route("/deploy-to-vercel").post(
    jwtMiddleware,
    deployZipToVercel
)

manusRoute.route("/vercel-deployment-status").post(
    jwtMiddleware,
    getVercelDeploymentStatus
)

export default manusRoute;