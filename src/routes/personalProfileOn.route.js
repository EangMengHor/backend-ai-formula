import { Router } from "express";
import { getUserPersonalProfileOnStatus } from "../controllers/personalProfile/getUserPersonalProfileOnStatus.js";
import { toggleUserPersonalProfileOnStatus } from "../controllers/personalProfile/toggleUserPersonalProfileOnStatus.js";
const personalProfileOnRoute = Router();

personalProfileOnRoute
  .route("/getUserPersonalProfileOnStatus")
  .post(getUserPersonalProfileOnStatus);

personalProfileOnRoute
  .route("/toggleUserPersonalProfileOnStatus")
  .post(toggleUserPersonalProfileOnStatus);

export { personalProfileOnRoute };
