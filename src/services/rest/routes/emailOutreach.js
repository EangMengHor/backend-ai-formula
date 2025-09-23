import { Router } from "express";
import { startEmailOutReachModule } from "../controller/emailOutreach/startEmailOutReachModule.js";
import { getUserEmailJobsController } from "../controller/emailOutreach/getUserEmailJobs.js";
import { getEmailJobDetailsController } from "../controller/emailOutreach/getEmailJobDetail.js";
import { getJobEngagementData } from "../controller/emailOutreach/getJobEngagementData.js";
import { getAllReply } from "../controller/emailOutreach/getAllReply.js";

const emailOutreachRouter = Router()

// activte the email outreach
emailOutreachRouter.route("/start-email-outreach-module").post(startEmailOutReachModule)
emailOutreachRouter.route("/getUserEmailJobs/:userId").get(getUserEmailJobsController)
emailOutreachRouter.route("/getEmailJobDetails/:jobId").get(getEmailJobDetailsController)
emailOutreachRouter.route("/getJobEngagementData/:jobId").get(getJobEngagementData)
emailOutreachRouter.route("/getAllReply/:userId").get(getAllReply)
export default emailOutreachRouter;