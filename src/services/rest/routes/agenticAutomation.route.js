import { Router } from "express";

const agenticAutomationRouter = Router();

// automations
agenticAutomationRouter.route("/getAutomationByUserId").post();
agenticAutomationRouter.route("/getAutomationById").post();

// jobs
agenticAutomationRouter.route("/triggerNewJob").post();
agenticAutomationRouter.route("/getAllJobsByUserId").post();
agenticAutomationRouter.route("/getJobById").post();
