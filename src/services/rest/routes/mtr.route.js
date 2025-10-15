import { Router } from "express";
import { getAmendmentJob } from "../controller/mtr/getAmendmentJob.js";
import { activateAmendment } from "../controller/mtr/activateAmendment.js";
import { getStateProjectionData } from "../controller/mtr/getStateProjectionData.js";
import { generateRegistrationLink } from "../controller/mtr/generateRegistrationLink.js";
import { getRegistrationData } from "../controller/mtr/getRegistrationData.js";

const mtrRouter = Router()

mtrRouter.route("/getAmendmentJob").post(getAmendmentJob)
mtrRouter.route("/activateAmendment").post(activateAmendment)

// tax projection
mtrRouter.route("/get-state-projection-data/:state").get(getStateProjectionData)

// registration
// webhook after payment
mtrRouter.route("/generate-registration-link").post(generateRegistrationLink)
// create new account
mtrRouter.route("/new-mtr-account").post()
// frontend route that check the validity of the link
mtrRouter.route("/get-registration-data").post(getRegistrationData)
export default mtrRouter