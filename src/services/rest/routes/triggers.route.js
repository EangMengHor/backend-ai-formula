import { Router } from "express";
import { createNewWorkflowWithRetry } from "../controller/triggers/createNewWorkflow.js";
import { storeUnconditionalTrigger } from "../controller/triggers/storeUnconditionalTrigger.js";
import { storeConditionalTrigger } from "../controller/triggers/storeConditionalTrigger.js";
import { executeConditionalTrigger } from "../controller/triggers/executeTrigger.js";
import { executeUnconditionalTrigger } from "../controller/triggers/executeUnconditionalTrigger.js";
import { getUserTriggerData } from "../controller/triggers/getUserTrigger.js";
import { getDashboardRecommendationTrigger } from "../controller/triggers/getDashboardRecommendationTrigger.js";
import { getTriggerJobDataByIdCore } from "../controller/triggers/getTriggerJobDataById.js";
import { getAllJobData } from "../controller/triggers/getAllJobData.js";
import { deleteTrigger } from "../controller/triggers/deleteTrigger.js";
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

