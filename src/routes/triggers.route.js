import { Router } from "express";
import { createNewWorkflowWithRetry } from "../controllers/triggers/createNewWorkflow.js";
import { storeUnconditionalTrigger } from "../controllers/triggers/storeUnconditionalTrigger.js";
import { storeConditionalTrigger } from "../controllers/triggers/storeConditionalTrigger.js";
import { executeConditionalTrigger } from "../controllers/triggers/executeTrigger.js";
import { executeUnconditionalTrigger } from "../controllers/triggers/executeUnconditionalTrigger.js";
import { getUserTriggerData } from "../controllers/triggers/getUserTrigger.js";
import { getDashboardRecommendationTrigger } from "../controllers/triggers/getDashboardRecommendationTrigger.js";
import { getTriggerJobDataByIdCore } from "../controllers/triggers/getTriggerJobDataById.js";
import { getAllJobData } from "../controllers/triggers/getAllJobData.js";
import { deleteTrigger } from "../controllers/triggers/deleteTrigger.js";
const triggers = Router();
triggers.route("/createNewWorkflow").post(createNewWorkflowWithRetry);
triggers.route("/storeConditionalTrigger").post(storeConditionalTrigger);
triggers.route("/storeUnconditionalTrigger").post(storeUnconditionalTrigger);
triggers.route("/execute/conditional").post(executeConditionalTrigger)
triggers.route("/execute/unconditional").post(executeUnconditionalTrigger);

triggers.route("/getUserTriggers").post(getUserTriggerData)
triggers.route("/getRecommendedTriggers").post(getDashboardRecommendationTrigger)
triggers.route("/getTriggerJobDataById/:triggerId").get(getTriggerJobDataByIdCore)
triggers.route("/getAllJobData").post(getAllJobData);
triggers.route("/deleteTrigger").post(deleteTrigger)
// triggers.route("/")
export default triggers;

