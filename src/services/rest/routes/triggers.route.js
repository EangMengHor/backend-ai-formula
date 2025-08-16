import { Router } from "express";
import { createNewWorkflowWithRetry } from "../controller/triggers/createNewWorkflow.js";
import { storeUnconditionalTrigger } from "../controller/triggers/storeUnconditionalTrigger.js";
import { storeConditionalTrigger } from "../controller/triggers/storeConditionalTrigger.js";
import { executeConditionalTrigger } from "../controller/triggers/executeTrigger.js";
import { executeUnconditionalTrigger } from "../controller/triggers/executeUnconditionalTrigger.js";
const triggers = Router();
triggers.route("/createNewWorkflow").post(createNewWorkflowWithRetry);
triggers.route("/storeConditionalTrigger").post(storeConditionalTrigger);
triggers.route("/storeUnconditionalTrigger").post(storeUnconditionalTrigger);
triggers.route("/execute/conditional").post(executeConditionalTrigger)
triggers.route("/execute/unconditional").post(executeUnconditionalTrigger)
// triggers.route("/trigger/unconditional").post(executeConditionalTrigger)
// triggers.route("/getUserTriggers").post()
// triggers.route("/getRecommendedTriggers").post()
// triggers.route("/getTriggerJobDataById").post()
// triggers.route("/")
export default triggers;

