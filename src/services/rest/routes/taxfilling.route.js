import { Router } from "express";
import { initialStartAndUpload } from "../controller/taxFilling/initialStartAndUpload.js";
import { jwtMiddleware } from "../../../middleware/jwt.middleware.js";
import { pollTaxFillingJob } from "../controller/taxFilling/pollTaxFillingJob.js";
import { organizeAndStartFilling } from "../controller/taxFilling/organizeAndStartFilling.js";

const taxFillingRouter = Router();


taxFillingRouter.route("/initial-start-upload").post(
    jwtMiddleware,
    initialStartAndUpload
);


taxFillingRouter.route("/organize-and-start-tax-filling-job").post(
    jwtMiddleware,
    organizeAndStartFilling
)

taxFillingRouter.route("/poll-tax-filling-job/:jobId").get(
    jwtMiddleware,
    pollTaxFillingJob
);

export default taxFillingRouter;