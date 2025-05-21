import { Router } from "express";
import { getUserPersonalProfile } from "../controller/personalProfile/getUserPersonalProfile.js";

const personalProfileRouter = Router();

personalProfileRouter
  .route("/getUserPersonalProfile").post(getUserPersonalProfile);

export { personalProfileRouter };