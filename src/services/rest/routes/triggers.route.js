import { Router } from "express";
import { createNewWorkflowWithRetry } from "../controller/triggers/createNewWorkflow.js";

const triggers = Router();

triggers.route("/createNewWorkflow").post(createNewWorkflowWithRetry);
// triggers.route("/saveWorkflow").post(saveWorkflow);

export default triggers;

