import { Router } from "express";
import multer from "multer";
import { workflowDashboard } from "../controllers/workflowDashboard/main.js";

const workflowDashboardRouter = Router();

const upload = multer({ dest: "uploads/" });

workflowDashboardRouter.route("/triggerJob").post(
  upload.array("files", 100), // <<< Multer middleware here
  workflowDashboard // <<< Your controller here
);

export { workflowDashboardRouter };
