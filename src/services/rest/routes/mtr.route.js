import { Router } from "express";
import { getAmendmentJob } from "../controller/mtr/getAmendmentJob.js";
import { activateAmendment } from "../controller/mtr/activateAmendment.js";
import { getStateProjectionData } from "../controller/mtr/getStateProjectionData.js";

const mtrRouter = Router()

mtrRouter.route("/getAmendmentJob").post(getAmendmentJob)
mtrRouter.route("/activateAmendment").post(activateAmendment)

// tax projection
mtrRouter.route("/get-state-projection-data/:state").get(getStateProjectionData)

export default mtrRouter