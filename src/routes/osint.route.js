import { Router } from "express";
import { getNewOsintInstanceWorkflowUpdate } from "../controllers/osint/getNewOsintInstanceWorkflowUpdate.js";
import { startOsint } from "../controllers/osint/startOsint.js";

const osintRoute = Router()

osintRoute.route("/getNewOsintInstanceWorkflowUpdate/:workflowId").get(getNewOsintInstanceWorkflowUpdate)
osintRoute.route("/osint").post(startOsint)
export default osintRoute;