import { Router } from "express";
import { pollMpptJob } from "../controller/mppt/pollMpptJob.js";
import { askDecision } from "../controller/mppt/askDecision.js";
import { getUserDecisionId } from "../controller/mppt/getUserDecisionId.js";
import { startMppt } from "../controller/mppt/startMppt.js";
import { getChatHistory } from "../controller/mppt/getChatHistory.js";
import { getUserJobs } from "../controller/mppt/getUserJobs.js";

const mpptRouter = Router()

mpptRouter.route("/start-mppt").post(startMppt)

mpptRouter.route("/poll-mppt-job/:jobId").get(pollMpptJob)

mpptRouter.route("/ask-decision-agent").post(askDecision)

mpptRouter.route("/get-user-decisions").post(getUserDecisionId)

mpptRouter.route("/get-chat-history/:sessionId").get(getChatHistory)

mpptRouter.route("/get-user-jobs").post(getUserJobs)

export default mpptRouter;