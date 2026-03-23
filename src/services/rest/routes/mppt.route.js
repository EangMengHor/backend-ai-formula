import { Router } from "express";
import { pollMpptJob } from "../controller/mppt/pollMpptJob.js";
import { askDecision } from "../controller/mppt/askDecision.js";
import { getUserDecisionId } from "../controller/mppt/getUserDecisionId.js";
import { startMppt } from "../controller/mppt/startMppt.js";
import { getChatHistory } from "../controller/mppt/getChatHistory.js";
import { getUserJobs } from "../controller/mppt/getUserJobs.js";
import { getContentToDownload } from "../controller/mppt/getContentToDownload.js";
import { addToFavorites } from "../controller/mppt/addToFavorites.js";
import { removeFromFavoritesController } from "../controller/mppt/removeFromFavoritesController.js";
import { getUserFavorites } from "../controller/mppt/getUserFavorites.js";

const mpptRouter = Router()

mpptRouter.route("/start-mppt").post(startMppt)

mpptRouter.route("/poll-mppt-job/:jobId").get(pollMpptJob)

mpptRouter.route("/ask-decision-agent").post(askDecision)

mpptRouter.route("/get-user-decisions").post(getUserDecisionId)

mpptRouter.route("/get-chat-history/:sessionId").get(getChatHistory)

mpptRouter.route("/get-user-jobs").post(getUserJobs)

mpptRouter.route("/get-content-to-download").post(getContentToDownload)

mpptRouter.route("/add-favorite").post(addToFavorites)

mpptRouter.route("/remove-favorite").post(removeFromFavoritesController)

mpptRouter.route("/get-user-favorites").post(getUserFavorites)

export default mpptRouter;