import { Router } from "express";
import { initialStartAndUpload } from "../controller/taxFilling/initialStartAndUpload.js";
import { jwtMiddleware } from "../../../middleware/jwt.middleware.js";
import { pollTaxFillingJob } from "../controller/taxFilling/pollTaxFillingJob.js";
import { organizeAndStartFilling } from "../controller/taxFilling/organizeAndStartFilling.js";
import { getUserTaxFilling } from "../controller/taxFilling/getUserTaxFilling.js";
import { mtrMiddleware } from "../../../middleware/mtrMiddleware.js";
import { taxfillingdocument } from "../../../db/services/bucket/bucketNames.js";
import { startFormDOL } from "../controller/taxFilling/startFormDOL.js";
import { pollFormDOL } from "../controller/taxFilling/pollFormDOL.js";
import { startEFilling } from "../controller/taxFilling/startEFilling.js";
import { pollEFilling } from "../controller/taxFilling/pollEFilling.js";

const taxFillingRouter = Router();


taxFillingRouter.route("/initial-start-upload").post(
    jwtMiddleware,
    initialStartAndUpload
);


taxFillingRouter.route("/organize-and-start-tax-filling-job").post(
    jwtMiddleware,
    (req, res, next) => mtrMiddleware(5, req, res, next),
    organizeAndStartFilling
)

taxFillingRouter.route("/poll-tax-filling-job/:jobId").get(
    jwtMiddleware,
    pollTaxFillingJob
);

taxFillingRouter.route("/get-user-tax-fillings").get(
    jwtMiddleware,
    getUserTaxFilling
)

// Form 5500 (DOL) routes
taxFillingRouter.route("/start-form-dol").post(
    jwtMiddleware,
    (req, res, next) => mtrMiddleware(6, req, res, next),
    startFormDOL
);

taxFillingRouter.route("/poll-form-dol/:id").get(
    jwtMiddleware,
    pollFormDOL
);

// E-Filling (Form 5500 XML) routes
taxFillingRouter.route("/start-e-filling").post(
    jwtMiddleware,
    (req, res, next) => mtrMiddleware(7, req, res, next),
    startEFilling
);

taxFillingRouter.route("/poll-e-filling/:id").get(
    jwtMiddleware,
    pollEFilling
);

export default taxFillingRouter;