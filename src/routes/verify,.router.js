import { Router } from "express";
import { verifyController } from "../controllers/verify/verifyController.js";

const verifyRouter = Router()

verifyRouter.route("/verify").post(verifyController)

export default verifyRouter;