import { Router } from "express";
import { startEmailOutReachModule } from "../controller/emailOutreach/startEmailOutReachModule.js";
import { getUserEmailJobsController } from "../controller/emailOutreach/getUserEmailJobs.js";
import { getEmailJobDetailsController } from "../controller/emailOutreach/getEmailJobDetail.js";

const emailOutreachRouter = Router()

// activte the email outreach
emailOutreachRouter.route("/start-email-outreach-module").post(startEmailOutReachModule)
emailOutreachRouter.route("/getUserEmailJobs/:userId").get(getUserEmailJobsController)
emailOutreachRouter.route("/getEmailJobDetails/:jobId").get(getEmailJobDetailsController)

export default emailOutreachRouter;