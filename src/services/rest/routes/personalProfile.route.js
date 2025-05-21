import { Router } from "express";

const personalProfileRouter = Router()

personalProfileRouter.route("/getUserPersonalProfile").post()

export { personalProfileRouter };