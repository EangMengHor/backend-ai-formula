import { Router } from "express";
import { getUserPersonalProfileOnStatus } from "../controller/personalProfile/getUserPersonalProfileOnStatus.js";
import { toggleUserPersonalProfileOnStatus } from "../controller/personalProfile/toggleUserPersonalProfileOnStatus.js";
const personalProfileOnRoute = Router();

personalProfileOnRoute
  .route("/getUserPersonalProfileOnStatus")
  .post(getUserPersonalProfileOnStatus);

personalProfileOnRoute
  .route("/toggleUserPersonalProfileOnStatus")
  .post(toggleUserPersonalProfileOnStatus);

export { personalProfileOnRoute };
