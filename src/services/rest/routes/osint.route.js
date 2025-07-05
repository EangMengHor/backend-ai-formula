import { Router } from "express";
import { getNewOsintInstanceWorkflowUpdate } from "../controller/osint/getNewOsintInstanceWorkflowUpdate.js";

const osintRoute = Router()

osintRoute.route("/getNewOsintInstanceWorkflowUpdate/:workflowId").get(getNewOsintInstanceWorkflowUpdate)

export default osintRoute;