import { Router } from "express";
import { getUserSavedWorkflow } from "../controller/userSavedWorkflow/getUserSavedWorkflow.js";
import { updateUserSavedWorkflowController } from "../controller/userSavedWorkflow/updateUserSavedWorkflow.js";
import { createUserSavedWorkflowController } from "../controller/userSavedWorkflow/createUserSavedWorkflow.js";

const userSavedWorkflowRouter = Router();

userSavedWorkflowRouter
  .route("/createUserSavedWorkflow")
  .post(createUserSavedWorkflowController);

userSavedWorkflowRouter
  .route("/getUserSavedWorkflow")
  .post(getUserSavedWorkflow);

// Route for creating or updating user personal profile
userSavedWorkflowRouter
  .route("/updateUserSavedWorkflow")
  .post(updateUserSavedWorkflowController);

export { userSavedWorkflowRouter };
