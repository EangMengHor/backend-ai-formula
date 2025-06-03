import { Router } from "express";
import { triggerNewJob } from "../controller/agenticAutomation/jobs/triggerNewJob.js";
import { jwtMiddleware } from "../../../middleware/jwt.middleware.js";
import { getAutomationsByUserId } from "../controller/agenticAutomation/automations/getAutomationByUserId.js";
import { getUserAutomationJob } from "../controller/agenticAutomation/jobs/getUserAutomationJobs.js";
import { getJobDataByJobId } from "../controller/agenticAutomation/jobs/getJobDataByJobId.js";

const agenticAutomationRouter = Router();

// automations
agenticAutomationRouter.route("/getAutomationByUserId").get(
    jwtMiddleware,
    getAutomationsByUserId
);
agenticAutomationRouter.route("/getAutomationById").get(

);

// jobs
agenticAutomationRouter.route("/triggerNewJob").post(triggerNewJob);
agenticAutomationRouter.route("/getAllJobsByUserId").get(
    jwtMiddleware,
    getUserAutomationJob
);
agenticAutomationRouter.route("/getJobById").post(getJobDataByJobId);

export { agenticAutomationRouter }