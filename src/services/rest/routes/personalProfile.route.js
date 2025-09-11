import { Router } from "express";
import { getUserPersonalProfile } from "../controller/personalProfile/getUserPersonalProfile.js";
import { getUserPersonalProfileStatus } from "../controller/personalProfile/getUserPersonalProfileStatus.js";
import { createUserPersonalProfileController } from "../controller/personalProfile/createUserPersonalProfile.js";

const personalProfileRouter = Router();

personalProfileRouter
  .route("/getUserPersonalProfile")
  .post(getUserPersonalProfile);

personalProfileRouter
  .route("/getUserPersonalProfileStatus")
  .post(getUserPersonalProfileStatus);

// Route for creating or updating user personal profile
personalProfileRouter
  .route("/create")
  .post(createUserPersonalProfileController);

export { personalProfileRouter };
