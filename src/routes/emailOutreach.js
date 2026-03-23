import { Router } from "express";
import { startEmailOutReachModule } from "../controllers/emailOutreach/startEmailOutReachModule.js";
import { getUserEmailJobsController } from "../controllers/emailOutreach/getUserEmailJobs.js";
import { getEmailJobDetailsController } from "../controllers/emailOutreach/getEmailJobDetail.js";
import { getJobEngagementData } from "../controllers/emailOutreach/getJobEngagementData.js";
import { getAllReply } from "../controllers/emailOutreach/getAllReply.js";
import { startPodcastSearch } from "../controllers/emailOutreach/startPodcastSearch.js";
import { getUserPodcastJobsController } from "../controllers/emailOutreach/getUserPodcastJobs.js";

const emailOutreachRouter = Router()

// activte the email outreach
emailOutreachRouter.route("/start-email-outreach-module").post(startEmailOutReachModule)
emailOutreachRouter.route("/getUserEmailJobs/:userId").get(getUserEmailJobsController)
emailOutreachRouter.route("/getEmailJobDetails/:jobId").get(getEmailJobDetailsController)
emailOutreachRouter.route("/getJobEngagementData/:jobId").get(getJobEngagementData)
emailOutreachRouter.route("/getAllReply/:userId").get(getAllReply)

// podcast search routes
emailOutreachRouter.route("/start-podcast-search").post(startPodcastSearch)
emailOutreachRouter.route("/getUserPodcastJobs/:userId").get(getUserPodcastJobsController)

export default emailOutreachRouter;