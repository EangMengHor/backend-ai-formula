import { Router } from "express";
import { getAmendmentJob } from "../controller/mtr/getAmendmentJob.js";
import { activateAmendment } from "../controller/mtr/activateAmendment.js";

const mtrRouter = Router()

mtrRouter.route("/getAmendmentJob").post(getAmendmentJob)
mtrRouter.route("/activateAmendment").post(activateAmendment)

export default mtrRouter