import { Router } from "express";
import { pollMpptJob } from "../controllers/mppt/pollMpptJob.js";
import { askDecision } from "../controllers/mppt/askDecision.js";
import { getUserDecisionId } from "../controllers/mppt/getUserDecisionId.js";
import { startMppt } from "../controllers/mppt/startMppt.js";
import { getChatHistory } from "../controllers/mppt/getChatHistory.js";
import { getUserJobs } from "../controllers/mppt/getUserJobs.js";
import { getContentToDownload } from "../controllers/mppt/getContentToDownload.js";

const mpptRouter = Router()

mpptRouter.route("/start-mppt").post(startMppt)

mpptRouter.route("/poll-mppt-job/:jobId").get(pollMpptJob)

mpptRouter.route("/ask-decision-agent").post(askDecision)

mpptRouter.route("/get-user-decisions").post(getUserDecisionId)

mpptRouter.route("/get-chat-history/:sessionId").get(getChatHistory)

mpptRouter.route("/get-user-jobs").post(getUserJobs)

mpptRouter.route("/get-content-to-download").post(getContentToDownload)
export default mpptRouter;