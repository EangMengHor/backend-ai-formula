import { Router } from "express";
import { getUserSavedWorkflow } from "../controllers/userSavedWorkflow/getUserSavedWorkflow.js";
import { updateUserSavedWorkflowController } from "../controllers/userSavedWorkflow/updateUserSavedWorkflow.js";
import { createUserSavedWorkflowController } from "../controllers/userSavedWorkflow/createUserSavedWorkflow.js";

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
