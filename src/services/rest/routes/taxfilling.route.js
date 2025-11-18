import { Router } from "express";
import { startTaxModule } from "../controller/taxFilling/startTaxModule.js";
import { jwtMiddleware } from "../../../middleware/jwt.middleware.js";
import { pollTaxFillingJob } from "../controller/taxFilling/pollTaxFillingJob.js";

const taxFillingRouter = Router();


taxFillingRouter.route("/start-tax-filling").post(
    jwtMiddleware,
    startTaxModule
);

taxFillingRouter.route("/poll-tax-filling-job/:jobId").get(
    jwtMiddleware,
    pollTaxFillingJob
);

export default taxFillingRouter;