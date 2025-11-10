import { Router } from "express";
import { getNewOsintInstanceWorkflowUpdate } from "../controller/osint/getNewOsintInstanceWorkflowUpdate.js";
import { startOsint } from "../controller/osint/startOsint.js";

const osintRoute = Router()

osintRoute.route("/getNewOsintInstanceWorkflowUpdate/:workflowId").get(getNewOsintInstanceWorkflowUpdate)
osintRoute.route("/osint").post(startOsint)
export default osintRoute;